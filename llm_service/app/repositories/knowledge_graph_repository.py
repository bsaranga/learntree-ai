"""
Repository for KnowledgeGraphs database operations.
Uses psycopg for PostgreSQL and Apache AGE for graph storage.

This repository manages:
- KnowledgeGraphs metadata (relational table via psycopg)
- Graph data via AGE (nodes/edges as vertices/edges in graph database)
"""
from typing import Dict, List, Optional

from app.core.database import execute_query_one
from app.models.entities import KnowledgeGraph
from app.repositories.age_graph_repository import age_graph_repository
from app.services.models.subgraph import (
    ConceptNode,
    GraphData,
    SubGraphCommands,
)


class KnowledgeGraphRepository:
    """
    Repository for KnowledgeGraphs data access operations.

    Uses psycopg for relational data and Apache AGE for graph storage.
    Each KnowledgeGraph maps to an AGE graph named: kg_<knowledge_graph_id>
    """

    def __init__(self):
        self.age_repo = age_graph_repository

    # ==================== KNOWLEDGE GRAPH OPERATIONS ====================

    async def get_by_id(self, knowledge_graph_id: str) -> Optional[KnowledgeGraph]:
        """
        Fetch a knowledge graph by its ID.

        Args:
            knowledge_graph_id: The ID of the knowledge graph to fetch

        Returns:
            The KnowledgeGraph entity or None if not found
        """
        row = await execute_query_one(
            'SELECT "Id", "Name", "Metadata", "UserId", "CreatedAt", "UpdatedAt" '
            'FROM "KnowledgeGraphs" WHERE "Id" = %s',
            (knowledge_graph_id,)
        )
        if row is None:
            return None
        return KnowledgeGraph.from_db_row(row)

    # ==================== GRAPH LIFECYCLE ====================

    async def has_subgraph(self, knowledge_graph_id: str) -> bool:
        """
        Check if the graph has been initialized with any data.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            True if graph has nodes, False otherwise
        """
        return await self.age_repo.has_any_data(knowledge_graph_id)

    async def create_subgraph(
        self,
        knowledge_graph_id: str,
        graph_data: Optional[GraphData] = None
    ) -> bool:
        """
        Create an AGE graph for a knowledge graph.

        If graph_data is provided, adds the initial nodes and edges.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            graph_data: Optional initial graph data

        Returns:
            True if created successfully
        """
        # Create the AGE graph
        created = await self.age_repo.create_graph(knowledge_graph_id)

        # Add initial data if provided
        if graph_data:
            if graph_data.nodes:
                await self.age_repo.add_nodes_batch(knowledge_graph_id, graph_data.nodes)
            if graph_data.edges:
                await self.age_repo.add_edges_batch(knowledge_graph_id, graph_data.edges)

        return created

    # ==================== NODE INDEX OPERATIONS ====================

    async def get_node_index_for_active_subgraph(
        self,
        knowledge_graph_id: str,
    ) -> Dict[str, ConceptNode]:
        """
        Get all nodes as a dictionary for duplicate detection.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            Dictionary of node_id -> ConceptNode
        """
        return await self.age_repo.get_node_index(knowledge_graph_id)

    # ==================== BATCH COMMAND OPERATIONS ====================

    async def apply_commands(
        self,
        knowledge_graph_id: str,
        commands: SubGraphCommands,
    ) -> bool:
        """
        Apply a batch of subgraph commands (add, update, delete).

        This method processes all commands in a single transaction:
        1. Deletes edges and nodes first
        2. Updates existing nodes
        3. Adds new nodes and edges

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            commands: SubGraphCommands containing all operations

        Returns:
            True if all operations succeeded
        """
        return await self.age_repo.apply_commands(knowledge_graph_id, commands)

    # ==================== GRAPH DATA RETRIEVAL ====================

    async def get_all_graph_data(self, knowledge_graph_id: str) -> Optional[GraphData]:
        """
        Get all nodes and edges from the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            GraphData containing all nodes and edges, or None if graph doesn't exist
        """
        if not await self.age_repo.graph_exists(knowledge_graph_id):
            return None
        return await self.age_repo.get_all_graph_data(knowledge_graph_id)

    async def get_knowledge_graph_id_for_node(self, node_id: str) -> Optional[str]:
        """
        Look up the knowledge graph ID that contains a specific node.

        Note: This operation is expensive with AGE as we need to search all graphs.
        Consider caching or using a different approach if called frequently.

        Args:
            node_id: The ID of the node to look up

        Returns:
            The knowledge graph ID if found, None otherwise
        """
        # This would require iterating through all graphs to find the node
        # For now, return None - this functionality may need redesign
        # with a node-to-graph lookup table if needed
        return None

    # ==================== TRAVERSAL OPERATIONS ====================

    async def get_neighbors(
        self,
        knowledge_graph_id: str,
        node_id: str,
        hops: int = 1,
        direction: str = "both"
    ) -> List[ConceptNode]:
        """
        Get neighboring nodes within N hops.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            node_id: The starting node ID
            hops: Number of hops to traverse
            direction: "in", "out", or "both"

        Returns:
            List of neighboring ConceptNodes
        """
        return await self.age_repo.get_neighbors(
            knowledge_graph_id, node_id, hops, direction
        )

    async def trace_to_root(
        self,
        knowledge_graph_id: str,
        node_id: str
    ) -> List[ConceptNode]:
        """
        Trace the path from a node back to root nodes.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            node_id: The starting node ID

        Returns:
            List of nodes forming the path to a root
        """
        return await self.age_repo.trace_to_root(knowledge_graph_id, node_id)

    async def find_shortest_path(
        self,
        knowledge_graph_id: str,
        source_node_id: str,
        target_node_id: str
    ) -> Optional[List[ConceptNode]]:
        """
        Find the shortest path between two nodes.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            source_node_id: The starting node ID
            target_node_id: The ending node ID

        Returns:
            List of nodes forming the shortest path, or None if no path exists
        """
        return await self.age_repo.find_shortest_path(
            knowledge_graph_id, source_node_id, target_node_id
        )

    async def search_nodes_by_name(
        self,
        knowledge_graph_id: str,
        query: str
    ) -> List[ConceptNode]:
        """
        Search for nodes by name (case-insensitive contains).

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            query: Search query string

        Returns:
            List of matching ConceptNodes
        """
        return await self.age_repo.search_nodes_by_name(knowledge_graph_id, query)

    async def get_node_by_id(
        self,
        knowledge_graph_id: str,
        node_id: str
    ) -> Optional[ConceptNode]:
        """
        Get a single node by its ID.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            node_id: The node ID to fetch

        Returns:
            The ConceptNode if found, None otherwise
        """
        return await self.age_repo.get_node_by_id(knowledge_graph_id, node_id)

    async def get_node_count(self, knowledge_graph_id: str) -> int:
        """
        Get the count of nodes in the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            Number of nodes
        """
        return await self.age_repo.get_node_count(knowledge_graph_id)

    async def get_edge_count(self, knowledge_graph_id: str) -> int:
        """
        Get the count of edges in the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            Number of edges
        """
        return await self.age_repo.get_edge_count(knowledge_graph_id)


# Singleton instance for use throughout the application
knowledge_graph_repository = KnowledgeGraphRepository()
