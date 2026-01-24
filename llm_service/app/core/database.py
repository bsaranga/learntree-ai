"""
Database configuration and connection management using psycopg3.

This module provides connection pooling for PostgreSQL with Apache AGE support.
All database operations (relational and graph) use this single connection pool.
"""
from contextlib import asynccontextmanager
from typing import AsyncGenerator, Any, LiteralString, cast

import psycopg
from psycopg import sql
from psycopg.rows import dict_row
from psycopg_pool import AsyncConnectionPool

from app.core.config import settings


def _get_connection_string() -> str:
    """Build psycopg connection string from settings."""
    return (
        f"host={settings.POSTGRES_HOST} "
        f"port={settings.POSTGRES_PORT} "
        f"dbname={settings.POSTGRES_DB} "
        f"user={settings.POSTGRES_USER} "
        f"password={settings.POSTGRES_PASSWORD}"
    )


# Global connection pool
_pool: AsyncConnectionPool | None = None


async def init_db_pool() -> None:
    """Initialize the database connection pool. Call this on application startup."""
    global _pool
    if _pool is None:
        _pool = AsyncConnectionPool(
            conninfo=_get_connection_string(),
            min_size=2,
            max_size=10,
            open=False,
        )
        await _pool.open()


async def close_db_pool() -> None:
    """Close the database connection pool. Call this on application shutdown."""
    global _pool
    if _pool is not None:
        await _pool.close()
        _pool = None


@asynccontextmanager
async def get_connection() -> AsyncGenerator[psycopg.AsyncConnection, None]:
    """
    Get a database connection from the pool.

    Usage:
        async with get_connection() as conn:
            async with conn.cursor() as cur:
                await cur.execute(...)
    """
    if _pool is None:
        raise RuntimeError("Database connection pool not initialized. Call init_db_pool() first.")

    async with _pool.connection() as conn:
        yield conn


@asynccontextmanager
async def get_age_connection() -> AsyncGenerator[psycopg.AsyncConnection, None]:
    """
    Get an AGE-configured database connection from the pool.

    The connection is automatically configured with:
    - AGE extension loaded
    - Search path set to include ag_catalog

    Usage:
        async with get_age_connection() as conn:
            async with conn.cursor() as cur:
                await cur.execute(...)
    """
    if _pool is None:
        raise RuntimeError("Database connection pool not initialized. Call init_db_pool() first.")

    async with _pool.connection() as conn:
        # Setup AGE for this connection
        await conn.execute("LOAD 'age'")
        await conn.execute('SET search_path = ag_catalog, "$user", public')
        yield conn


async def execute_query(
    query: LiteralString,
    params: tuple | None = None,
) -> list[dict[str, Any]]:
    """
    Execute a SQL query and return results as dictionaries.

    Args:
        query: SQL query to execute
        params: Optional query parameters

    Returns:
        List of result dictionaries with column names as keys
    """
    async with get_connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(query, params)
            return await cur.fetchall()


async def execute_query_one(
    query: LiteralString,
    params: tuple | None = None,
) -> dict[str, Any] | None:
    """
    Execute a SQL query and return a single result as a dictionary.

    Args:
        query: SQL query to execute
        params: Optional query parameters

    Returns:
        Result dictionary or None if no results
    """
    async with get_connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(query, params)
            return await cur.fetchone()


async def execute_write(
    query: LiteralString,
    params: tuple | None = None,
) -> None:
    """
    Execute a SQL write query (INSERT, UPDATE, DELETE).

    Args:
        query: SQL query to execute
        params: Optional query parameters
    """
    async with get_connection() as conn:
        async with conn.cursor() as cur:
            await cur.execute(query, params)
        await conn.commit()


# ==================== AGE/Cypher Operations ====================


async def execute_cypher(
    graph_name: str,
    cypher_query: str,
    columns: list[tuple[str, str]] | None = None,
) -> list[dict]:
    """
    Execute a Cypher query and return results as dictionaries.

    Args:
        graph_name: Name of the AGE graph
        cypher_query: Cypher query to execute
        columns: List of (name, type) tuples for result columns.
                 Default is [("result", "agtype")]

    Returns:
        List of result dictionaries with column names as keys

    Example:
        results = await execute_cypher(
            "my_graph",
            "MATCH (n:Person) RETURN n, n.name",
            [("node", "agtype"), ("name", "agtype")]
        )
    """
    if columns is None:
        columns = [("result", "agtype")]

    # Build column definition using sql.SQL for safe composition
    col_parts = [
        sql.SQL("{} {}").format(
            sql.Identifier(name),
            sql.SQL(cast(LiteralString, typ))
        )
        for name, typ in columns
    ]
    col_def = sql.SQL(", ").join(col_parts)

    query: sql.Composed = sql.SQL(
        "SELECT * FROM cypher({graph}, $${cypher}$$) as ({cols})"
    ).format(
        graph=sql.Literal(graph_name),
        cypher=sql.SQL(cast(LiteralString, cypher_query)),
        cols=col_def,
    )

    async with get_age_connection() as conn:
        async with conn.cursor() as cur:
            await cur.execute(query)
            rows = await cur.fetchall()

            # Convert to list of dicts
            col_names = [c[0] for c in columns]
            return [dict(zip(col_names, row)) for row in rows]


async def execute_cypher_write(
    graph_name: str,
    cypher_query: str,
) -> None:
    """
    Execute a Cypher write query (CREATE, SET, DELETE, etc.).

    This automatically commits the transaction.

    Args:
        graph_name: Name of the AGE graph
        cypher_query: Cypher query to execute
    """
    query: sql.Composed = sql.SQL(
        "SELECT * FROM cypher({graph}, $${cypher}$$) as (result agtype)"
    ).format(
        graph=sql.Literal(graph_name),
        cypher=sql.SQL(cast(LiteralString, cypher_query)),
    )

    async with get_age_connection() as conn:
        async with conn.cursor() as cur:
            await cur.execute(query)
        await conn.commit()


async def graph_exists(graph_name: str) -> bool:
    """Check if an AGE graph exists."""
    async with get_age_connection() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                "SELECT EXISTS(SELECT 1 FROM ag_catalog.ag_graph WHERE name = %s)",
                (graph_name,)
            )
            row = await cur.fetchone()
            return row[0] if row else False


async def create_graph(graph_name: str) -> bool:
    """
    Create an AGE graph if it doesn't exist.

    Returns:
        True if created, False if already exists
    """
    if await graph_exists(graph_name):
        return False

    query: sql.Composed = sql.SQL(
        "SELECT * FROM ag_catalog.create_graph({name})"
    ).format(name=sql.Literal(graph_name))

    async with get_age_connection() as conn:
        async with conn.cursor() as cur:
            await cur.execute(query)
        await conn.commit()
    return True


async def drop_graph(graph_name: str) -> bool:
    """
    Drop an AGE graph if it exists.

    Returns:
        True if dropped, False if didn't exist
    """
    if not await graph_exists(graph_name):
        return False

    query: sql.Composed = sql.SQL(
        "SELECT * FROM ag_catalog.drop_graph({name}, true)"
    ).format(name=sql.Literal(graph_name))

    async with get_age_connection() as conn:
        async with conn.cursor() as cur:
            await cur.execute(query)
        await conn.commit()
    return True
