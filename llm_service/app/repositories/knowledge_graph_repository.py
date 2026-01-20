"""
Repository for KnowledgeGraphs and SubGraph database operations.
Uses PostgreSQL JSONB operations for efficient node/edge manipulation
without deserializing/serializing the entire JSON structure.
"""
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Dict, Optional, List, cast
import uuid
import json

from sqlalchemy import text
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.generated import (
    KnowledgeGraphs,
    KnowledgeGraphSubGraph,
    KnowledgeGraphSubGraphNodeIndex,
    KnowledgeGraphSubGraphEdgeIndex
)
from app.services.models.subgraph import (
    ConceptNode,
    ConceptEdge,
    GraphData,
    NodeData,
    SubGraphCommands,
)


@dataclass
class AddNodesResult:
    """Result of add_nodes operation, includes the subgraph(s) used."""
    success: bool
    subgraph_ids: List[uuid.UUID]
    new_subgraph_created: bool


@dataclass
class AddEdgesResult:
    """Result of add_edges operation, includes the subgraph(s) used."""
    success: bool
    subgraph_ids: List[uuid.UUID]
    new_subgraph_created: bool


class KnowledgeGraphRepository:
    """
    Repository for KnowledgeGraphs and SubGraph data access operations.

    Uses PostgreSQL JSONB operations (jsonb_set, jsonb_insert, etc.) to
    manipulate graph data directly in the database without full
    deserialization/serialization cycles.

    When a subgraph exceeds nodes_per_row_limit, it is marked as full
    and a new subgraph is created to continue adding nodes/edges.
    """

    DEFAULT_NODES_PER_ROW_LIMIT = 1000

    def __init__(self, db: AsyncSession, nodes_per_row_limit: int = DEFAULT_NODES_PER_ROW_LIMIT):
        self.db = db
        self.nodes_per_row_limit = nodes_per_row_limit

    # ==================== KNOWLEDGE GRAPH OPERATIONS ====================

    async def get_by_id(self, knowledge_graph_id: str) -> Optional[KnowledgeGraphs]:
        """
        Fetch a knowledge graph by its ID.

        Args:
            knowledge_graph_id: The ID of the knowledge graph to fetch

        Returns:
            The KnowledgeGraphs entity or None if not found
        """
        return await self.db.get(KnowledgeGraphs, knowledge_graph_id)

    # ==================== SUBGRAPH OPERATIONS ====================

    async def _get_node_count(self, subgraph_id: uuid.UUID) -> int:
        """Get the current number of nodes in a subgraph using PostgreSQL jsonb_array_length."""
        count_sql = text("""
            SELECT jsonb_array_length("GraphData"->'nodes') as node_count
            FROM "KnowledgeGraphSubGraph"
            WHERE "Id" = :subgraph_id
        """)
        result = await self.db.execute(count_sql, {"subgraph_id": subgraph_id})
        row = result.fetchone()
        return row.node_count if row else 0

    async def _get_knowledge_graph_id(self, subgraph_id: uuid.UUID) -> Optional[str]:
        """Get the knowledge graph ID for a subgraph."""
        sql = text("""
            SELECT "KnowledgeGraphId"
            FROM "KnowledgeGraphSubGraph"
            WHERE "Id" = :subgraph_id
        """)
        result = await self.db.execute(sql, {"subgraph_id": subgraph_id})
        row = result.fetchone()
        return row.KnowledgeGraphId if row else None

    async def _mark_subgraph_full(self, subgraph_id: uuid.UUID) -> None:
        """Mark a subgraph as full."""
        now = datetime.now(timezone.utc)
        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "IsFull" = true,
                "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)
        await self.db.execute(
            update_sql,
            {"subgraph_id": subgraph_id, "updated_at": now}
        )

    async def _has_non_full_subgraph(self, knowledge_graph_id: str) -> bool:
        """
        Check if a non-full subgraph exists for a knowledge graph.

        Args:
            knowledge_graph_id: The ID of the parent knowledge graph

        Returns:
            True if a non-full subgraph exists, False otherwise
        """
        sql = text("""
            SELECT EXISTS(
                SELECT 1
                FROM "KnowledgeGraphSubGraph"
                WHERE "KnowledgeGraphId" = :knowledge_graph_id
                  AND "IsFull" = false
            ) as exists
        """)
        result = await self.db.execute(sql, {"knowledge_graph_id": knowledge_graph_id})
        row = result.fetchone()
        return row.exists if row else False

    async def has_subgraph(self, knowledge_graph_id: str) -> bool:
        """
        Check if any subgraph exists for a knowledge graph (full or non-full).

        Args:
            knowledge_graph_id: The ID of the parent knowledge graph

        Returns:
            True if any subgraph exists, False otherwise
        """
        sql = text("""
            SELECT EXISTS(
                SELECT 1
                FROM "KnowledgeGraphSubGraph"
                WHERE "KnowledgeGraphId" = :knowledge_graph_id
            ) as exists
        """)
        result = await self.db.execute(sql, {"knowledge_graph_id": knowledge_graph_id})
        row = result.fetchone()
        return row.exists if row else False

    async def get_node_index_for_active_subgraph(
        self,
        knowledge_graph_id: str,
    ) -> Dict[str, ConceptNode]:
        """
        Load the node index for the active (non-full) subgraph of a knowledge graph.

        Returns a dictionary mapping node IDs to ConceptNode objects for fast lookup.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            Dictionary of node_id -> ConceptNode for all nodes in the active subgraph
        """
        sql = text("""
            SELECT ni."NodeId", ni."NodeData"
            FROM "KnowledgeGraphSubGraphNodeIndex" ni
            JOIN "KnowledgeGraphSubGraph" sg ON ni."SubgraphId" = sg."Id"
            WHERE sg."KnowledgeGraphId" = :knowledge_graph_id
              AND sg."IsFull" = false
        """)
        result = await self.db.execute(sql, {"knowledge_graph_id": knowledge_graph_id})
        rows = result.fetchall()

        node_index: Dict[str, ConceptNode] = {}
        for row in rows:
            node_data = row.NodeData
            node_index[row.NodeId] = ConceptNode(
                id=node_data["id"],
                name=node_data["name"],
                data=NodeData(**node_data["data"]),
            )

        return node_index

    async def create_subgraph(
        self,
        knowledge_graph_id: str,
        graph_data: Optional[GraphData] = None
    ) -> Optional[KnowledgeGraphSubGraph]:
        """
        Create a new subgraph for a knowledge graph.

        Only creates a new subgraph if no non-full subgraph exists for this
        knowledge graph. If a non-full subgraph already exists, returns None.

        Args:
            knowledge_graph_id: The ID of the parent knowledge graph
            graph_data: Optional initial graph data with nodes and edges
            is_full: Whether this represents the complete knowledge graph

        Returns:
            The created KnowledgeGraphSubGraph entity, or None if a non-full
            subgraph already exists
        """
        # Check for existing non-full subgraph
        if await self._has_non_full_subgraph(knowledge_graph_id):
            return None

        # No non-full subgraph exists, create a new one
        now = datetime.now(timezone.utc)
        subgraph_id = uuid.uuid4()

        initial_data = {"nodes": [], "edges": []}
        if graph_data:
            initial_data = graph_data.model_dump()

        subgraph = KnowledgeGraphSubGraph(
            Id=subgraph_id,
            KnowledgeGraphId=knowledge_graph_id,
            GraphData=initial_data,
            IsFull=False,
            CreatedAt=now,
            UpdatedAt=now,
        )

        self.db.add(subgraph)
        await self.db.flush()

        # Create index entries for initial nodes and edges
        if graph_data:
            for node in graph_data.nodes:
                await self._create_node_index(subgraph_id, node)
            for edge in graph_data.edges:
                await self._create_edge_index(subgraph_id, edge)

        await self.db.commit()
        await self.db.refresh(subgraph)

        return subgraph

    # ==================== NODE OPERATIONS ====================

    async def add_nodes(
        self,
        subgraph_id: uuid.UUID,
        nodes: List[ConceptNode],
    ) -> AddNodesResult:
        """
        Add one or more nodes to the subgraph's GraphData using PostgreSQL JSON operations.
        Also creates the corresponding node index entries.

        If adding nodes would exceed the nodes_per_row_limit, the current subgraph is
        marked as full and a new subgraph is created to continue adding nodes.

        Args:
            subgraph_id: The subgraph to add nodes to
            nodes: List of nodes to add (can be single or multiple)

        Returns:
            AddNodesResult with success status, subgraph IDs used, and whether a new subgraph was created
        """
        if not nodes:
            return AddNodesResult(success=True, subgraph_ids=[subgraph_id], new_subgraph_created=False)

        current_count = await self._get_node_count(subgraph_id)
        available_space = self.nodes_per_row_limit - current_count

        # If all nodes fit in current subgraph
        if len(nodes) <= available_space:
            success = await self._add_nodes_to_subgraph(subgraph_id, nodes)
            return AddNodesResult(success=success, subgraph_ids=[subgraph_id], new_subgraph_created=False)

        # Need to split nodes across subgraphs
        subgraph_ids_used: List[uuid.UUID] = []
        remaining_nodes = nodes
        current_subgraph_id = subgraph_id
        new_subgraph_created = False

        # Add nodes that fit in the current subgraph
        if available_space > 0:
            nodes_for_current = remaining_nodes[:available_space]
            remaining_nodes = remaining_nodes[available_space:]
            success = await self._add_nodes_to_subgraph(current_subgraph_id, nodes_for_current)
            if not success:
                return AddNodesResult(success=False, subgraph_ids=[], new_subgraph_created=False)
            subgraph_ids_used.append(current_subgraph_id)

        # Mark current subgraph as full and create new ones for remaining nodes
        if remaining_nodes:
            await self._mark_subgraph_full(current_subgraph_id)
            if current_subgraph_id not in subgraph_ids_used:
                subgraph_ids_used.append(current_subgraph_id)

            # Get knowledge_graph_id for creating new subgraphs
            knowledge_graph_id = await self._get_knowledge_graph_id(current_subgraph_id)
            if not knowledge_graph_id:
                return AddNodesResult(success=False, subgraph_ids=subgraph_ids_used, new_subgraph_created=False)

            # Create new subgraphs as needed
            while remaining_nodes:
                nodes_for_new = remaining_nodes[:self.nodes_per_row_limit]
                remaining_nodes = remaining_nodes[self.nodes_per_row_limit:]

                # Determine if this new subgraph will be full
                is_full = len(nodes_for_new) >= self.nodes_per_row_limit

                new_subgraph = await self._create_empty_subgraph(knowledge_graph_id, is_full=is_full)
                new_subgraph_created = True

                success = await self._add_nodes_to_subgraph(new_subgraph.Id, nodes_for_new)
                if not success:
                    return AddNodesResult(success=False, subgraph_ids=subgraph_ids_used, new_subgraph_created=new_subgraph_created)

                subgraph_ids_used.append(new_subgraph.Id)

        await self.db.commit()
        return AddNodesResult(success=True, subgraph_ids=subgraph_ids_used, new_subgraph_created=new_subgraph_created)

    async def _add_nodes_to_subgraph(
        self,
        subgraph_id: uuid.UUID,
        nodes: List[ConceptNode],
    ) -> bool:
        """Internal method to add nodes to a specific subgraph without limit checking."""
        if not nodes:
            return True

        now = datetime.now(timezone.utc)
        nodes_json = json.dumps([n.model_dump() for n in nodes])

        # Use jsonb concatenation to append all nodes at once
        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{nodes}',
                ("GraphData"->'nodes') || CAST(:nodes_json AS jsonb)
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "nodes_json": nodes_json,
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for node in nodes:
                await self._create_node_index(subgraph_id, node)
            return True

        return False

    async def _create_empty_subgraph(
        self,
        knowledge_graph_id: str,
        is_full: bool = False,
    ) -> KnowledgeGraphSubGraph:
        """Create an empty subgraph without committing (for use in transactions)."""
        now = datetime.now(timezone.utc)
        subgraph_id = uuid.uuid4()

        subgraph = KnowledgeGraphSubGraph(
            Id=subgraph_id,
            KnowledgeGraphId=knowledge_graph_id,
            GraphData={"nodes": [], "edges": []},
            IsFull=is_full,
            CreatedAt=now,
            UpdatedAt=now,
        )

        self.db.add(subgraph)
        await self.db.flush()
        return subgraph

    async def update_nodes(
        self,
        subgraph_id: uuid.UUID,
        nodes: List[ConceptNode],
    ) -> bool:
        """
        Update one or more nodes in the subgraph's GraphData using PostgreSQL JSON operations.
        Also updates the corresponding node index entries.

        This replaces matching nodes entirely with the provided node data.

        Args:
            subgraph_id: The subgraph containing the nodes
            nodes: List of nodes with updated data (matched by id)

        Returns:
            True if successful, False otherwise
        """
        if not nodes:
            return True

        now = datetime.now(timezone.utc)

        # Build a map of node_id -> new_node_data for efficient lookup
        node_updates = {node.id: node.model_dump() for node in nodes}
        node_ids = list(node_updates.keys())

        # Use a single SQL statement that rebuilds the nodes array,
        # replacing matching nodes with updated versions
        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{nodes}',
                (
                    SELECT jsonb_agg(
                        CASE
                            WHEN node->>'id' = ANY(:node_ids)
                            THEN (
                                SELECT value::jsonb
                                FROM jsonb_each_text(CAST(:node_updates AS jsonb))
                                WHERE key = node->>'id'
                            )
                            ELSE node
                        END
                    )
                    FROM jsonb_array_elements("GraphData"->'nodes') AS node
                )
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "node_ids": node_ids,
                "node_updates": json.dumps(node_updates),
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for node in nodes:
                await self._update_node_index_direct(subgraph_id, node)
            await self.db.commit()
            return True

        return False

    async def delete_nodes(
        self,
        subgraph_id: uuid.UUID,
        node_ids: List[str],
    ) -> bool:
        """
        Delete one or more nodes from the subgraph's GraphData using PostgreSQL JSON operations.
        Also removes the corresponding node index entries.

        Args:
            subgraph_id: The subgraph containing the nodes
            node_ids: List of node IDs to delete

        Returns:
            True if successful, False otherwise
        """
        if not node_ids:
            return True

        now = datetime.now(timezone.utc)

        # Use jsonb_agg to rebuild the nodes array excluding the deleted nodes
        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{nodes}',
                COALESCE(
                    (SELECT jsonb_agg(node)
                     FROM jsonb_array_elements("GraphData"->'nodes') AS node
                     WHERE NOT (node->>'id' = ANY(:node_ids))),
                    '[]'::jsonb
                )
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "node_ids": node_ids,
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for node_id in node_ids:
                await self._delete_node_index(subgraph_id, node_id)
            await self.db.commit()
            return True

        return False

    # ==================== EDGE OPERATIONS ====================

    async def add_edges(
        self,
        subgraph_id: uuid.UUID,
        edges: List[ConceptEdge],
    ) -> AddEdgesResult:
        """
        Add one or more edges to the subgraph's GraphData using PostgreSQL JSON operations.
        Also creates the corresponding edge index entries.

        If adding edges would cause the subgraph to exceed the nodes_per_row_limit
        (based on node count), the current subgraph is marked as full and a new
        subgraph is created to continue adding edges.

        Args:
            subgraph_id: The subgraph to add edges to
            edges: List of edges to add (can be single or multiple)

        Returns:
            AddEdgesResult with success status, subgraph IDs used, and whether a new subgraph was created
        """
        if not edges:
            return AddEdgesResult(success=True, subgraph_ids=[subgraph_id], new_subgraph_created=False)

        # Check if current subgraph is at or over limit
        current_count = await self._get_node_count(subgraph_id)

        # If subgraph is already at limit, mark as full and create new subgraph for edges
        if current_count >= self.nodes_per_row_limit:
            await self._mark_subgraph_full(subgraph_id)

            knowledge_graph_id = await self._get_knowledge_graph_id(subgraph_id)
            if not knowledge_graph_id:
                return AddEdgesResult(success=False, subgraph_ids=[subgraph_id], new_subgraph_created=False)

            new_subgraph = await self._create_empty_subgraph(knowledge_graph_id)
            success = await self._add_edges_to_subgraph(new_subgraph.Id, edges)
            await self.db.commit()
            return AddEdgesResult(
                success=success,
                subgraph_ids=[subgraph_id, new_subgraph.Id],
                new_subgraph_created=True
            )

        # Add edges to current subgraph
        success = await self._add_edges_to_subgraph(subgraph_id, edges)
        await self.db.commit()
        return AddEdgesResult(success=success, subgraph_ids=[subgraph_id], new_subgraph_created=False)

    async def _add_edges_to_subgraph(
        self,
        subgraph_id: uuid.UUID,
        edges: List[ConceptEdge],
    ) -> bool:
        """Internal method to add edges to a specific subgraph."""
        if not edges:
            return True

        now = datetime.now(timezone.utc)
        edges_json = json.dumps([e.model_dump() for e in edges])

        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{edges}',
                ("GraphData"->'edges') || CAST(:edges_json AS jsonb)
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "edges_json": edges_json,
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for edge in edges:
                await self._create_edge_index(subgraph_id, edge)
            return True

        return False

    async def update_edges(
        self,
        subgraph_id: uuid.UUID,
        edges: List[ConceptEdge],
    ) -> bool:
        """
        Update one or more edges in the subgraph's GraphData using PostgreSQL JSON operations.
        Also updates the corresponding edge index entries.

        This replaces matching edges entirely with the provided edge data.

        Args:
            subgraph_id: The subgraph containing the edges
            edges: List of edges with updated data (matched by id)

        Returns:
            True if successful, False otherwise
        """
        if not edges:
            return True

        now = datetime.now(timezone.utc)

        # Build a map of edge_id -> new_edge_data for efficient lookup
        edge_updates = {edge.id: edge.model_dump() for edge in edges}
        edge_ids = list(edge_updates.keys())

        # Use a single SQL statement that rebuilds the edges array,
        # replacing matching edges with updated versions
        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{edges}',
                (
                    SELECT jsonb_agg(
                        CASE
                            WHEN edge->>'id' = ANY(:edge_ids)
                            THEN (
                                SELECT value::jsonb
                                FROM jsonb_each_text(CAST(:edge_updates AS jsonb))
                                WHERE key = edge->>'id'
                            )
                            ELSE edge
                        END
                    )
                    FROM jsonb_array_elements("GraphData"->'edges') AS edge
                )
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "edge_ids": edge_ids,
                "edge_updates": json.dumps(edge_updates),
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for edge in edges:
                await self._update_edge_index_direct(subgraph_id, edge)
            await self.db.commit()
            return True

        return False

    async def delete_edges(
        self,
        subgraph_id: uuid.UUID,
        edge_ids: List[str],
    ) -> bool:
        """
        Delete one or more edges from the subgraph's GraphData using PostgreSQL JSON operations.
        Also removes the corresponding edge index entries.

        Args:
            subgraph_id: The subgraph containing the edges
            edge_ids: List of edge IDs to delete

        Returns:
            True if successful, False otherwise
        """
        if not edge_ids:
            return True

        now = datetime.now(timezone.utc)

        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{edges}',
                COALESCE(
                    (SELECT jsonb_agg(edge)
                     FROM jsonb_array_elements("GraphData"->'edges') AS edge
                     WHERE NOT (edge->>'id' = ANY(:edge_ids))),
                    '[]'::jsonb
                )
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "edge_ids": edge_ids,
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for edge_id in edge_ids:
                await self._delete_edge_index(subgraph_id, edge_id)
            await self.db.commit()
            return True

        return False

    # ==================== INDEX MANAGEMENT (Private) ====================

    async def _create_node_index(
        self,
        subgraph_id: uuid.UUID,
        node: ConceptNode,
    ) -> None:
        """Create a node index entry."""
        now = datetime.now(timezone.utc)

        node_index = KnowledgeGraphSubGraphNodeIndex(
            NodeId=node.id,
            SubgraphId=subgraph_id,
            NodeData=node.model_dump(),
            CreatedAt=now,
            UpdatedAt=now,
        )
        self.db.add(node_index)

    async def _update_node_index_direct(
        self,
        subgraph_id: uuid.UUID,
        node: ConceptNode,
    ) -> None:
        """Update a node index entry directly with provided node data."""
        now = datetime.now(timezone.utc)

        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraphNodeIndex"
            SET "NodeData" = CAST(:node_data AS jsonb),
                "UpdatedAt" = :updated_at
            WHERE "SubgraphId" = :subgraph_id
              AND "NodeId" = :node_id
        """)
        await self.db.execute(
            update_sql,
            {
                "node_data": json.dumps(node.model_dump()),
                "updated_at": now,
                "subgraph_id": subgraph_id,
                "node_id": node.id,
            }
        )

    async def _delete_node_index(
        self,
        subgraph_id: uuid.UUID,
        node_id: str,
    ) -> None:
        """Delete a node index entry."""
        delete_sql = text("""
            DELETE FROM "KnowledgeGraphSubGraphNodeIndex"
            WHERE "SubgraphId" = :subgraph_id
              AND "NodeId" = :node_id
        """)
        await self.db.execute(
            delete_sql,
            {"subgraph_id": subgraph_id, "node_id": node_id}
        )

    async def _create_edge_index(
        self,
        subgraph_id: uuid.UUID,
        edge: ConceptEdge,
    ) -> None:
        """Create an edge index entry."""
        now = datetime.now(timezone.utc)

        edge_index = KnowledgeGraphSubGraphEdgeIndex(
            EdgeId=edge.id,
            SubgraphId=subgraph_id,
            EdgeDescription=f"{edge.source} -> {edge.target}",
            EdgeData=edge.model_dump(),
            CreatedAt=now,
            UpdatedAt=now,
        )
        self.db.add(edge_index)

    async def _update_edge_index_direct(
        self,
        subgraph_id: uuid.UUID,
        edge: ConceptEdge,
    ) -> None:
        """Update an edge index entry directly with provided edge data."""
        now = datetime.now(timezone.utc)
        edge_description = f"{edge.source} -> {edge.target}"

        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraphEdgeIndex"
            SET "EdgeData" = CAST(:edge_data AS jsonb),
                "EdgeDescription" = :edge_description,
                "UpdatedAt" = :updated_at
            WHERE "SubgraphId" = :subgraph_id
              AND "EdgeId" = :edge_id
        """)
        await self.db.execute(
            update_sql,
            {
                "edge_data": json.dumps(edge.model_dump()),
                "edge_description": edge_description,
                "updated_at": now,
                "subgraph_id": subgraph_id,
                "edge_id": edge.id,
            }
        )

    async def _delete_edge_index(
        self,
        subgraph_id: uuid.UUID,
        edge_id: str,
    ) -> None:
        """Delete an edge index entry."""
        delete_sql = text("""
            DELETE FROM "KnowledgeGraphSubGraphEdgeIndex"
            WHERE "SubgraphId" = :subgraph_id
              AND "EdgeId" = :edge_id
        """)
        await self.db.execute(
            delete_sql,
            {"subgraph_id": subgraph_id, "edge_id": edge_id}
        )

    # ==================== BATCH COMMAND OPERATIONS ====================

    async def apply_commands(
        self,
        knowledge_graph_id: str,
        commands: SubGraphCommands,
    ) -> bool:
        """
        Apply a batch of subgraph commands (add, update, delete) for nodes and edges.

        This method processes all commands in a single transaction:
        1. Deletes nodes and edges first (to avoid conflicts)
        2. Updates existing nodes and edges
        3. Adds new nodes and edges

        If no subgraph exists for the knowledge graph, a new one is created.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            commands: SubGraphCommands containing all operations to apply

        Returns:
            True if all operations succeeded, False otherwise
        """
        if commands.is_empty():
            return True

        # Get or create subgraph
        subgraph = await self._get_or_create_subgraph(knowledge_graph_id)
        if not subgraph:
            return False

        subgraph_id = subgraph.Id

        # Process deletions first
        if commands.node_ids_to_delete:
            success = await self._delete_nodes_without_commit(subgraph_id, commands.node_ids_to_delete)
            if not success:
                return False

        if commands.edge_ids_to_delete:
            success = await self._delete_edges_without_commit(subgraph_id, commands.edge_ids_to_delete)
            if not success:
                return False

        # Process updates
        if commands.nodes_to_update:
            success = await self._update_nodes_without_commit(subgraph_id, commands.nodes_to_update)
            if not success:
                return False

        if commands.edges_to_update:
            success = await self._update_edges_without_commit(subgraph_id, commands.edges_to_update)
            if not success:
                return False

        # Process additions
        if commands.nodes_to_add:
            result = await self.add_nodes(subgraph_id, commands.nodes_to_add)
            if not result.success:
                return False

        if commands.edges_to_add:
            result = await self.add_edges(subgraph_id, commands.edges_to_add)
            if not result.success:
                return False

        await self.db.commit()
        return True

    async def _get_or_create_subgraph(
        self,
        knowledge_graph_id: str,
    ) -> Optional[KnowledgeGraphSubGraph]:
        """
        Get the current non-full subgraph for a knowledge graph, or create one if none exists.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            The non-full subgraph, or a newly created one
        """
        # Try to get existing non-full subgraph
        sql = text("""
            SELECT "Id", "KnowledgeGraphId", "GraphData", "IsFull", "CreatedAt", "UpdatedAt"
            FROM "KnowledgeGraphSubGraph"
            WHERE "KnowledgeGraphId" = :knowledge_graph_id
              AND "IsFull" = false
            LIMIT 1
        """)
        result = await self.db.execute(sql, {"knowledge_graph_id": knowledge_graph_id})
        row = result.fetchone()

        if row:
            return KnowledgeGraphSubGraph(
                Id=row.Id,
                KnowledgeGraphId=row.KnowledgeGraphId,
                GraphData=row.GraphData,
                IsFull=row.IsFull,
                CreatedAt=row.CreatedAt,
                UpdatedAt=row.UpdatedAt,
            )

        # No non-full subgraph exists, create a new one
        return await self._create_empty_subgraph(knowledge_graph_id)

    async def _delete_nodes_without_commit(
        self,
        subgraph_id: uuid.UUID,
        node_ids: List[str],
    ) -> bool:
        """Delete nodes without committing (for use in transactions)."""
        if not node_ids:
            return True

        now = datetime.now(timezone.utc)

        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{nodes}',
                COALESCE(
                    (SELECT jsonb_agg(node)
                     FROM jsonb_array_elements("GraphData"->'nodes') AS node
                     WHERE NOT (node->>'id' = ANY(:node_ids))),
                    '[]'::jsonb
                )
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "node_ids": node_ids,
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for node_id in node_ids:
                await self._delete_node_index(subgraph_id, node_id)
            return True

        return False

    async def _delete_edges_without_commit(
        self,
        subgraph_id: uuid.UUID,
        edge_ids: List[str],
    ) -> bool:
        """Delete edges without committing (for use in transactions)."""
        if not edge_ids:
            return True

        now = datetime.now(timezone.utc)

        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{edges}',
                COALESCE(
                    (SELECT jsonb_agg(edge)
                     FROM jsonb_array_elements("GraphData"->'edges') AS edge
                     WHERE NOT (edge->>'id' = ANY(:edge_ids))),
                    '[]'::jsonb
                )
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "edge_ids": edge_ids,
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for edge_id in edge_ids:
                await self._delete_edge_index(subgraph_id, edge_id)
            return True

        return False

    async def _update_nodes_without_commit(
        self,
        subgraph_id: uuid.UUID,
        nodes: List[ConceptNode],
    ) -> bool:
        """Update nodes without committing (for use in transactions)."""
        if not nodes:
            return True

        now = datetime.now(timezone.utc)

        node_updates = {node.id: node.model_dump() for node in nodes}
        node_ids = list(node_updates.keys())

        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{nodes}',
                (
                    SELECT jsonb_agg(
                        CASE
                            WHEN node->>'id' = ANY(:node_ids)
                            THEN (
                                SELECT value::jsonb
                                FROM jsonb_each_text(CAST(:node_updates AS jsonb))
                                WHERE key = node->>'id'
                            )
                            ELSE node
                        END
                    )
                    FROM jsonb_array_elements("GraphData"->'nodes') AS node
                )
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "node_ids": node_ids,
                "node_updates": json.dumps(node_updates),
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for node in nodes:
                await self._update_node_index_direct(subgraph_id, node)
            return True

        return False

    async def _update_edges_without_commit(
        self,
        subgraph_id: uuid.UUID,
        edges: List[ConceptEdge],
    ) -> bool:
        """Update edges without committing (for use in transactions)."""
        if not edges:
            return True

        now = datetime.now(timezone.utc)

        edge_updates = {edge.id: edge.model_dump() for edge in edges}
        edge_ids = list(edge_updates.keys())

        update_sql = text("""
            UPDATE "KnowledgeGraphSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{edges}',
                (
                    SELECT jsonb_agg(
                        CASE
                            WHEN edge->>'id' = ANY(:edge_ids)
                            THEN (
                                SELECT value::jsonb
                                FROM jsonb_each_text(CAST(:edge_updates AS jsonb))
                                WHERE key = edge->>'id'
                            )
                            ELSE edge
                        END
                    )
                    FROM jsonb_array_elements("GraphData"->'edges') AS edge
                )
            ),
            "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)

        result = await self.db.execute(
            update_sql,
            {
                "edge_ids": edge_ids,
                "edge_updates": json.dumps(edge_updates),
                "updated_at": now,
                "subgraph_id": subgraph_id,
            }
        )

        if cast(CursorResult, result).rowcount > 0:
            for edge in edges:
                await self._update_edge_index_direct(subgraph_id, edge)
            return True

        return False

    # ==================== GRAPH DATA RETRIEVAL ====================

    async def get_all_graph_data(self, knowledge_graph_id: str) -> GraphData:
        """
        Fetch and merge graph data from all subgraphs for a knowledge graph.

        Retrieves nodes and edges from all subgraphs (both full and non-full)
        and merges them into a single GraphData object.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            GraphData containing all nodes and edges from all subgraphs
        """
        sql = text("""
            SELECT "GraphData"
            FROM "KnowledgeGraphSubGraph"
            WHERE "KnowledgeGraphId" = :knowledge_graph_id
        """)
        result = await self.db.execute(sql, {"knowledge_graph_id": knowledge_graph_id})
        rows = result.fetchall()

        all_nodes: List[ConceptNode] = []
        all_edges: List[ConceptEdge] = []

        for row in rows:
            graph_data = row.GraphData
            if graph_data:
                for node_data in graph_data.get("nodes", []):
                    all_nodes.append(ConceptNode(
                        id=node_data["id"],
                        name=node_data["name"],
                        data=NodeData(**node_data["data"]),
                    ))
                for edge_data in graph_data.get("edges", []):
                    all_edges.append(ConceptEdge(
                        id=edge_data["id"],
                        source=edge_data["source"],
                        target=edge_data["target"],
                        data=edge_data.get("data", {}),
                    ))

        return GraphData(nodes=all_nodes, edges=all_edges)

    async def get_knowledge_graph_id_for_node(self, node_id: str) -> Optional[str]:
        """
        Look up the knowledge graph ID that contains a specific node.

        Args:
            node_id: The ID of the node to look up

        Returns:
            The knowledge graph ID if found, None otherwise
        """
        sql = text("""
            SELECT sg."KnowledgeGraphId"
            FROM "KnowledgeGraphSubGraphNodeIndex" ni
            JOIN "KnowledgeGraphSubGraph" sg ON ni."SubgraphId" = sg."Id"
            WHERE ni."NodeId" = :node_id
            LIMIT 1
        """)
        result = await self.db.execute(sql, {"node_id": node_id})
        row = result.fetchone()
        return row.KnowledgeGraphId if row else None
