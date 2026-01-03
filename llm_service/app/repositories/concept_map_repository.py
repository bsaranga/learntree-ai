"""
Repository for ConceptMaps and SubGraph database operations.
Uses PostgreSQL JSONB operations for efficient node/edge manipulation
without deserializing/serializing the entire JSON structure.
"""
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Optional, List
import uuid
import json

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.generated import (
    ConceptMaps,
    ConceptMapSubGraph,
    ConceptMapSubGraphNodeIndex,
    ConceptMapSubGraphEdgeIndex
)
from app.services.models.subgraph import (
    ConceptNode,
    ConceptEdge,
    GraphData,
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


class ConceptMapRepository:
    """
    Repository for ConceptMaps and SubGraph data access operations.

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

    # ==================== CONCEPT MAP OPERATIONS ====================

    async def get_by_id(self, concept_map_id: str) -> Optional[ConceptMaps]:
        """
        Fetch a concept map by its ID.

        Args:
            concept_map_id: The ID of the concept map to fetch

        Returns:
            The ConceptMaps entity or None if not found
        """
        return await self.db.get(ConceptMaps, concept_map_id)

    # ==================== SUBGRAPH OPERATIONS ====================

    async def _get_node_count(self, subgraph_id: uuid.UUID) -> int:
        """Get the current number of nodes in a subgraph using PostgreSQL jsonb_array_length."""
        count_sql = text("""
            SELECT jsonb_array_length("GraphData"->'nodes') as node_count
            FROM "ConceptMapSubGraph"
            WHERE "Id" = :subgraph_id
        """)
        result = await self.db.execute(count_sql, {"subgraph_id": subgraph_id})
        row = result.fetchone()
        return row.node_count if row else 0

    async def _get_concept_map_id(self, subgraph_id: uuid.UUID) -> Optional[str]:
        """Get the concept map ID for a subgraph."""
        sql = text("""
            SELECT "ConceptMapId"
            FROM "ConceptMapSubGraph"
            WHERE "Id" = :subgraph_id
        """)
        result = await self.db.execute(sql, {"subgraph_id": subgraph_id})
        row = result.fetchone()
        return row.ConceptMapId if row else None

    async def _mark_subgraph_full(self, subgraph_id: uuid.UUID) -> None:
        """Mark a subgraph as full."""
        now = datetime.now(timezone.utc)
        update_sql = text("""
            UPDATE "ConceptMapSubGraph"
            SET "IsFull" = true,
                "UpdatedAt" = :updated_at
            WHERE "Id" = :subgraph_id
        """)
        await self.db.execute(
            update_sql,
            {"subgraph_id": subgraph_id, "updated_at": now}
        )

    async def _has_non_full_subgraph(self, concept_map_id: str) -> bool:
        """
        Check if a non-full subgraph exists for a concept map.

        Args:
            concept_map_id: The ID of the parent concept map

        Returns:
            True if a non-full subgraph exists, False otherwise
        """
        sql = text("""
            SELECT EXISTS(
                SELECT 1
                FROM "ConceptMapSubGraph"
                WHERE "ConceptMapId" = :concept_map_id
                  AND "IsFull" = false
            ) as exists
        """)
        result = await self.db.execute(sql, {"concept_map_id": concept_map_id})
        row = result.fetchone()
        return row.exists if row else False

    async def has_subgraph(self, concept_map_id: str) -> bool:
        """
        Check if any subgraph exists for a concept map (full or non-full).

        Args:
            concept_map_id: The ID of the parent concept map

        Returns:
            True if any subgraph exists, False otherwise
        """
        sql = text("""
            SELECT EXISTS(
                SELECT 1
                FROM "ConceptMapSubGraph"
                WHERE "ConceptMapId" = :concept_map_id
            ) as exists
        """)
        result = await self.db.execute(sql, {"concept_map_id": concept_map_id})
        row = result.fetchone()
        return row.exists if row else False

    async def create_subgraph(
        self,
        concept_map_id: str,
        graph_data: Optional[GraphData] = None
    ) -> Optional[ConceptMapSubGraph]:
        """
        Create a new subgraph for a concept map.

        Only creates a new subgraph if no non-full subgraph exists for this
        concept map. If a non-full subgraph already exists, returns None.

        Args:
            concept_map_id: The ID of the parent concept map
            graph_data: Optional initial graph data with nodes and edges
            is_full: Whether this represents the complete concept map

        Returns:
            The created ConceptMapSubGraph entity, or None if a non-full
            subgraph already exists
        """
        # Check for existing non-full subgraph
        if await self._has_non_full_subgraph(concept_map_id):
            return None

        # No non-full subgraph exists, create a new one
        now = datetime.now(timezone.utc)
        subgraph_id = uuid.uuid4()

        initial_data = {"nodes": [], "edges": []}
        if graph_data:
            initial_data = graph_data.model_dump()

        subgraph = ConceptMapSubGraph(
            Id=subgraph_id,
            ConceptMapId=concept_map_id,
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

            # Get concept_map_id for creating new subgraphs
            concept_map_id = await self._get_concept_map_id(current_subgraph_id)
            if not concept_map_id:
                return AddNodesResult(success=False, subgraph_ids=subgraph_ids_used, new_subgraph_created=False)

            # Create new subgraphs as needed
            while remaining_nodes:
                nodes_for_new = remaining_nodes[:self.nodes_per_row_limit]
                remaining_nodes = remaining_nodes[self.nodes_per_row_limit:]

                # Determine if this new subgraph will be full
                is_full = len(nodes_for_new) >= self.nodes_per_row_limit

                new_subgraph = await self._create_empty_subgraph(concept_map_id, is_full=is_full)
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
            UPDATE "ConceptMapSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{nodes}',
                ("GraphData"->'nodes') || :nodes_json::jsonb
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

        if result.rowcount > 0:
            for node in nodes:
                await self._create_node_index(subgraph_id, node)
            return True

        return False

    async def _create_empty_subgraph(
        self,
        concept_map_id: str,
        is_full: bool = False,
    ) -> ConceptMapSubGraph:
        """Create an empty subgraph without committing (for use in transactions)."""
        now = datetime.now(timezone.utc)
        subgraph_id = uuid.uuid4()

        subgraph = ConceptMapSubGraph(
            Id=subgraph_id,
            ConceptMapId=concept_map_id,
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
            UPDATE "ConceptMapSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{nodes}',
                (
                    SELECT jsonb_agg(
                        CASE
                            WHEN node->>'id' = ANY(:node_ids)
                            THEN (
                                SELECT value::jsonb
                                FROM jsonb_each_text(:node_updates::jsonb)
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

        if result.rowcount > 0:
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
            UPDATE "ConceptMapSubGraph"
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

        if result.rowcount > 0:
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

            concept_map_id = await self._get_concept_map_id(subgraph_id)
            if not concept_map_id:
                return AddEdgesResult(success=False, subgraph_ids=[subgraph_id], new_subgraph_created=False)

            new_subgraph = await self._create_empty_subgraph(concept_map_id)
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
            UPDATE "ConceptMapSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{edges}',
                ("GraphData"->'edges') || :edges_json::jsonb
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

        if result.rowcount > 0:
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
            UPDATE "ConceptMapSubGraph"
            SET "GraphData" = jsonb_set(
                "GraphData",
                '{edges}',
                (
                    SELECT jsonb_agg(
                        CASE
                            WHEN edge->>'id' = ANY(:edge_ids)
                            THEN (
                                SELECT value::jsonb
                                FROM jsonb_each_text(:edge_updates::jsonb)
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

        if result.rowcount > 0:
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
            UPDATE "ConceptMapSubGraph"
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

        if result.rowcount > 0:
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

        node_index = ConceptMapSubGraphNodeIndex(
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
            UPDATE "ConceptMapSubGraphNodeIndex"
            SET "NodeData" = :node_data::jsonb,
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
            DELETE FROM "ConceptMapSubGraphNodeIndex"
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

        edge_index = ConceptMapSubGraphEdgeIndex(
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
            UPDATE "ConceptMapSubGraphEdgeIndex"
            SET "EdgeData" = :edge_data::jsonb,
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
            DELETE FROM "ConceptMapSubGraphEdgeIndex"
            WHERE "SubgraphId" = :subgraph_id
              AND "EdgeId" = :edge_id
        """)
        await self.db.execute(
            delete_sql,
            {"subgraph_id": subgraph_id, "edge_id": edge_id}
        )
