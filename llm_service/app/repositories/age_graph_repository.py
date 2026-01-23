"""
Repository for Apache AGE graph database operations.
Uses Cypher queries through ag_catalog for native graph storage.

Each KnowledgeGraph is stored as a separate AGE graph with namespace: kg_<id>
Vertices use label: Concept
Edges use label: RELATES_TO

This module uses psycopg + age driver for native AGE support,
replacing the previous SQLAlchemy implementation.
"""
import json
from dataclasses import dataclass
from typing import Dict, List, Optional, Any

from app.core.database import (
    execute_cypher,
    execute_cypher_write,
    graph_exists,
    create_graph,
    drop_graph,
)
from app.services.models.subgraph import (
    ConceptNode,
    ConceptEdge,
    GraphData,
    NodeData,
    SubGraphCommands,
)


def _sanitize_graph_name(knowledge_graph_id: str) -> str:
    """
    Convert a knowledge graph ID to a valid AGE graph name.
    AGE graph names cannot contain hyphens, so we replace them with underscores.
    """
    return f"kg_{knowledge_graph_id.replace('-', '_')}"


def _escape_cypher_string(value: str) -> str:
    """Escape a string for use in Cypher queries."""
    if value is None:
        return "null"
    # Escape single quotes and backslashes
    escaped = value.replace("\\", "\\\\").replace("'", "\\'")
    return f"'{escaped}'"


@dataclass
class AGEVertex:
    """Represents a vertex returned from AGE."""
    id: int  # AGE internal ID
    label: str
    properties: Dict[str, Any]


@dataclass
class AGEEdge:
    """Represents an edge returned from AGE."""
    id: int  # AGE internal ID
    start_id: int
    end_id: int
    label: str
    properties: Dict[str, Any]


class AGEGraphRepository:
    """
    Repository for Apache AGE graph operations.

    Each KnowledgeGraph maps to an AGE graph with name: kg_<knowledge_graph_id>
    Nodes are stored as vertices with label 'Concept'
    Edges are stored as edges with label 'RELATES_TO'

    Vertex properties:
      - node_id: str (SHA256 hash, used for lookup)
      - name: str
      - type: str (root, static_root, leaf, hub)
      - incoming: int
      - outgoing: int
      - timestamp: str (ISO format)
      - peek_description: str | null

    Edge properties:
      - edge_id: str (SHA256 hash)
      - timestamp: str (ISO format)

    This repository uses psycopg with the AGE connection pool for all operations.
    """

    # ==================== GRAPH LIFECYCLE ====================

    async def create_graph(self, knowledge_graph_id: str) -> bool:
        """
        Create an AGE graph for a knowledge graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            True if created successfully, False if graph already exists
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)
        return await create_graph(graph_name)

    async def drop_graph(self, knowledge_graph_id: str) -> bool:
        """
        Drop an AGE graph for a knowledge graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            True if dropped successfully, False if graph didn't exist
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)
        return await drop_graph(graph_name)

    async def graph_exists(self, knowledge_graph_id: str) -> bool:
        """
        Check if an AGE graph exists for a knowledge graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            True if graph exists, False otherwise
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)
        return await graph_exists(graph_name)

    # ==================== NODE OPERATIONS ====================

    async def add_node(self, knowledge_graph_id: str, node: ConceptNode) -> bool:
        """
        Add a single node (vertex) to the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            node: The ConceptNode to add

        Returns:
            True if successful
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        peek_desc = _escape_cypher_string(node.data.peek_description) if node.data.peek_description else 'null'

        cypher = f"""
            CREATE (:Concept {{
                node_id: {_escape_cypher_string(node.id)},
                name: {_escape_cypher_string(node.name)},
                type: {_escape_cypher_string(node.data.type)},
                incoming: {node.data.incoming},
                outgoing: {node.data.outgoing},
                timestamp: {_escape_cypher_string(node.data.timestamp)},
                peek_description: {peek_desc}
            }})
        """

        await execute_cypher_write(graph_name, cypher)
        return True

    async def add_nodes_batch(
        self,
        knowledge_graph_id: str,
        nodes: List[ConceptNode]
    ) -> bool:
        """
        Add multiple nodes (vertices) to the graph in a single transaction.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            nodes: List of ConceptNodes to add

        Returns:
            True if successful
        """
        if not nodes:
            return True

        graph_name = _sanitize_graph_name(knowledge_graph_id)

        # Build CREATE statements for all nodes
        create_parts = []
        for node in nodes:
            peek_desc = _escape_cypher_string(node.data.peek_description) if node.data.peek_description else 'null'
            create_parts.append(f"""
                (:Concept {{
                    node_id: {_escape_cypher_string(node.id)},
                    name: {_escape_cypher_string(node.name)},
                    type: {_escape_cypher_string(node.data.type)},
                    incoming: {node.data.incoming},
                    outgoing: {node.data.outgoing},
                    timestamp: {_escape_cypher_string(node.data.timestamp)},
                    peek_description: {peek_desc}
                }})
            """)

        cypher = f"CREATE {', '.join(create_parts)}"
        await execute_cypher_write(graph_name, cypher)
        return True

    async def update_node(self, knowledge_graph_id: str, node: ConceptNode) -> bool:
        """
        Update a node's properties in the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            node: The ConceptNode with updated data

        Returns:
            True if successful
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        peek_desc = _escape_cypher_string(node.data.peek_description) if node.data.peek_description else 'null'

        cypher = f"""
            MATCH (n:Concept {{node_id: {_escape_cypher_string(node.id)}}})
            SET n.name = {_escape_cypher_string(node.name)},
                n.type = {_escape_cypher_string(node.data.type)},
                n.incoming = {node.data.incoming},
                n.outgoing = {node.data.outgoing},
                n.timestamp = {_escape_cypher_string(node.data.timestamp)},
                n.peek_description = {peek_desc}
        """

        await execute_cypher_write(graph_name, cypher)
        return True

    async def delete_node(self, knowledge_graph_id: str, node_id: str) -> bool:
        """
        Delete a node and all its connected edges from the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            node_id: The SHA256 node ID to delete

        Returns:
            True if successful
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        cypher = f"""
            MATCH (n:Concept {{node_id: {_escape_cypher_string(node_id)}}})
            DETACH DELETE n
        """

        await execute_cypher_write(graph_name, cypher)
        return True

    async def get_node_by_id(
        self,
        knowledge_graph_id: str,
        node_id: str
    ) -> Optional[ConceptNode]:
        """
        Get a node by its SHA256 ID.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            node_id: The SHA256 node ID

        Returns:
            ConceptNode if found, None otherwise
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        cypher = f"""
            MATCH (n:Concept {{node_id: {_escape_cypher_string(node_id)}}})
            RETURN n
        """

        rows = await execute_cypher(graph_name, cypher, [("n", "agtype")])

        if not rows:
            return None

        return self._parse_vertex_to_node(rows[0]["n"])

    async def get_all_nodes(self, knowledge_graph_id: str) -> List[ConceptNode]:
        """
        Get all nodes from the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            List of all ConceptNodes
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        cypher = """
            MATCH (n:Concept)
            RETURN n
        """

        rows = await execute_cypher(graph_name, cypher, [("n", "agtype")])

        nodes = []
        for row in rows:
            node = self._parse_vertex_to_node(row["n"])
            if node:
                nodes.append(node)
        return nodes

    async def get_node_index(
        self,
        knowledge_graph_id: str
    ) -> Dict[str, ConceptNode]:
        """
        Get all nodes as a dictionary keyed by node_id for fast lookup.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            Dictionary mapping node_id -> ConceptNode
        """
        nodes = await self.get_all_nodes(knowledge_graph_id)
        return {node.id: node for node in nodes}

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
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        # Use toLower for case-insensitive search
        escaped_query = _escape_cypher_string(query.lower())

        cypher = f"""
            MATCH (n:Concept)
            WHERE toLower(n.name) CONTAINS {escaped_query}
            RETURN n
        """

        rows = await execute_cypher(graph_name, cypher, [("n", "agtype")])

        nodes = []
        for row in rows:
            node = self._parse_vertex_to_node(row["n"])
            if node:
                nodes.append(node)
        return nodes

    async def get_node_count(self, knowledge_graph_id: str) -> int:
        """
        Get the count of nodes in the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            Number of nodes
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        cypher = """
            MATCH (n:Concept)
            RETURN count(n) as cnt
        """

        rows = await execute_cypher(graph_name, cypher, [("cnt", "agtype")])

        if not rows:
            return 0

        # Parse the agtype count result
        count_val = rows[0]["cnt"]
        if count_val is None:
            return 0
        return int(str(count_val))

    # ==================== EDGE OPERATIONS ====================

    async def add_edge(self, knowledge_graph_id: str, edge: ConceptEdge) -> bool:
        """
        Add an edge between two existing nodes.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            edge: The ConceptEdge to add

        Returns:
            True if successful
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)
        timestamp = edge.data.get("timestamp", "") if edge.data else ""

        cypher = f"""
            MATCH (source:Concept {{node_id: {_escape_cypher_string(edge.source)}}}),
                  (target:Concept {{node_id: {_escape_cypher_string(edge.target)}}})
            CREATE (source)-[:RELATES_TO {{
                edge_id: {_escape_cypher_string(edge.id)},
                timestamp: {_escape_cypher_string(timestamp)}
            }}]->(target)
        """

        await execute_cypher_write(graph_name, cypher)
        return True

    async def add_edges_batch(
        self,
        knowledge_graph_id: str,
        edges: List[ConceptEdge]
    ) -> bool:
        """
        Add multiple edges in a single transaction.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            edges: List of ConceptEdges to add

        Returns:
            True if successful
        """
        if not edges:
            return True

        # Add edges one by one in same session (AGE doesn't support batch edge creation well)
        for edge in edges:
            await self.add_edge(knowledge_graph_id, edge)
        return True

    async def delete_edge(self, knowledge_graph_id: str, edge_id: str) -> bool:
        """
        Delete an edge by its SHA256 ID.

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            edge_id: The SHA256 edge ID to delete

        Returns:
            True if successful
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        cypher = f"""
            MATCH ()-[r:RELATES_TO {{edge_id: {_escape_cypher_string(edge_id)}}}]->()
            DELETE r
        """

        await execute_cypher_write(graph_name, cypher)
        return True

    async def get_all_edges(self, knowledge_graph_id: str) -> List[ConceptEdge]:
        """
        Get all edges from the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            List of all ConceptEdges
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        # Get edges with source and target node_ids
        cypher = """
            MATCH (source:Concept)-[r:RELATES_TO]->(target:Concept)
            RETURN r, source.node_id, target.node_id
        """

        rows = await execute_cypher(
            graph_name,
            cypher,
            [("r", "agtype"), ("source_id", "agtype"), ("target_id", "agtype")]
        )

        edges = []
        for row in rows:
            edge = self._parse_edge_to_concept_edge(row["r"], row["source_id"], row["target_id"])
            if edge:
                edges.append(edge)
        return edges

    async def get_edge_count(self, knowledge_graph_id: str) -> int:
        """
        Get the count of edges in the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            Number of edges
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        cypher = """
            MATCH ()-[r:RELATES_TO]->()
            RETURN count(r) as cnt
        """

        rows = await execute_cypher(graph_name, cypher, [("cnt", "agtype")])

        if not rows:
            return 0

        count_val = rows[0]["cnt"]
        if count_val is None:
            return 0
        return int(str(count_val))

    # ==================== GRAPH DATA OPERATIONS ====================

    async def get_all_graph_data(self, knowledge_graph_id: str) -> GraphData:
        """
        Get all nodes and edges from the graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            GraphData containing all nodes and edges
        """
        nodes = await self.get_all_nodes(knowledge_graph_id)
        edges = await self.get_all_edges(knowledge_graph_id)
        return GraphData(nodes=nodes, edges=edges)

    async def has_any_data(self, knowledge_graph_id: str) -> bool:
        """
        Check if the graph has any nodes.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            True if graph has at least one node
        """
        # Check if graph exists first
        if not await self.graph_exists(knowledge_graph_id):
            return False

        count = await self.get_node_count(knowledge_graph_id)
        return count > 0

    # ==================== BATCH COMMAND OPERATIONS ====================

    async def apply_commands(
        self,
        knowledge_graph_id: str,
        commands: SubGraphCommands
    ) -> bool:
        """
        Apply a batch of subgraph commands (add, update, delete).

        This method processes all commands in order:
        1. Deletes nodes and edges first (to avoid conflicts)
        2. Updates existing nodes
        3. Adds new nodes
        4. Adds new edges (must be after nodes exist)

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            commands: SubGraphCommands containing all operations

        Returns:
            True if all operations succeeded
        """
        if commands.is_empty():
            return True

        # Ensure graph exists
        if not await self.graph_exists(knowledge_graph_id):
            await self.create_graph(knowledge_graph_id)

        # Process deletions first
        for edge_id in commands.edge_ids_to_delete:
            await self.delete_edge(knowledge_graph_id, edge_id)

        for node_id in commands.node_ids_to_delete:
            await self.delete_node(knowledge_graph_id, node_id)

        # Process updates
        for node in commands.nodes_to_update:
            await self.update_node(knowledge_graph_id, node)

        # Process additions - nodes first, then edges
        if commands.nodes_to_add:
            await self.add_nodes_batch(knowledge_graph_id, commands.nodes_to_add)

        if commands.edges_to_add:
            await self.add_edges_batch(knowledge_graph_id, commands.edges_to_add)

        return True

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
            hops: Number of hops to traverse (default 1)
            direction: "in", "out", or "both"

        Returns:
            List of neighboring ConceptNodes
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        # Build direction pattern
        if direction == "out":
            edge_pattern = f"-[:RELATES_TO*1..{hops}]->"
        elif direction == "in":
            edge_pattern = f"<-[:RELATES_TO*1..{hops}]-"
        else:
            edge_pattern = f"-[:RELATES_TO*1..{hops}]-"

        cypher = f"""
            MATCH (start:Concept {{node_id: {_escape_cypher_string(node_id)}}})
                  {edge_pattern}(neighbor:Concept)
            WHERE neighbor.node_id <> {_escape_cypher_string(node_id)}
            RETURN DISTINCT neighbor
        """

        rows = await execute_cypher(graph_name, cypher, [("neighbor", "agtype")])

        nodes = []
        for row in rows:
            node = self._parse_vertex_to_node(row["neighbor"])
            if node:
                nodes.append(node)
        return nodes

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
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        cypher = f"""
            MATCH path = shortestPath(
                (source:Concept {{node_id: {_escape_cypher_string(source_node_id)}}})-[:RELATES_TO*]-(target:Concept {{node_id: {_escape_cypher_string(target_node_id)}}})
            )
            UNWIND nodes(path) as n
            RETURN n
        """

        try:
            rows = await execute_cypher(graph_name, cypher, [("n", "agtype")])

            if not rows:
                return None

            nodes = []
            for row in rows:
                node = self._parse_vertex_to_node(row["n"])
                if node:
                    nodes.append(node)
            return nodes if nodes else None
        except Exception:
            return None

    async def trace_to_root(
        self,
        knowledge_graph_id: str,
        node_id: str
    ) -> List[ConceptNode]:
        """
        Trace the path from a node back to root nodes (type='root' or 'static_root').

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            node_id: The starting node ID

        Returns:
            List of nodes forming the path to a root
        """
        graph_name = _sanitize_graph_name(knowledge_graph_id)

        # Find shortest path to any root node
        cypher = f"""
            MATCH path = shortestPath(
                (start:Concept {{node_id: {_escape_cypher_string(node_id)}}})-[:RELATES_TO*]->(root:Concept)
            )
            WHERE root.type IN ['root', 'static_root']
            UNWIND nodes(path) as n
            RETURN n
        """

        try:
            rows = await execute_cypher(graph_name, cypher, [("n", "agtype")])

            nodes = []
            for row in rows:
                node = self._parse_vertex_to_node(row["n"])
                if node:
                    nodes.append(node)
            return nodes
        except Exception:
            # If no path found, return just the starting node
            start_node = await self.get_node_by_id(knowledge_graph_id, node_id)
            return [start_node] if start_node else []

    # ==================== PARSING HELPERS ====================

    def _parse_vertex_to_node(self, agtype_value) -> Optional[ConceptNode]:
        """
        Parse an agtype vertex value to a ConceptNode.

        AGE returns vertices in format:
        {"id": 123, "label": "Concept", "properties": {...}}::vertex
        """
        try:
            # Convert agtype to string and parse
            value_str = str(agtype_value)

            # Remove ::vertex suffix if present
            if "::vertex" in value_str:
                value_str = value_str.replace("::vertex", "")

            # Parse as JSON
            data = json.loads(value_str)
            props = data.get("properties", {})

            return ConceptNode(
                id=props.get("node_id", ""),
                name=props.get("name", ""),
                data=NodeData(
                    name=props.get("name", ""),
                    incoming=props.get("incoming", 0),
                    outgoing=props.get("outgoing", 0),
                    type=props.get("type", "leaf"),
                    timestamp=props.get("timestamp", ""),
                    peek_description=props.get("peek_description"),
                ),
            )
        except Exception:
            return None

    def _parse_edge_to_concept_edge(
        self,
        agtype_edge,
        source_node_id,
        target_node_id
    ) -> Optional[ConceptEdge]:
        """
        Parse an agtype edge value to a ConceptEdge.

        AGE returns edges in format:
        {"id": 123, "start_id": 456, "end_id": 789, "label": "RELATES_TO", "properties": {...}}::edge
        """
        try:
            # Convert agtype to string and parse
            edge_str = str(agtype_edge)
            source_str = str(source_node_id).strip('"')
            target_str = str(target_node_id).strip('"')

            # Remove ::edge suffix if present
            if "::edge" in edge_str:
                edge_str = edge_str.replace("::edge", "")

            # Parse as JSON
            data = json.loads(edge_str)
            props = data.get("properties", {})

            return ConceptEdge(
                id=props.get("edge_id", ""),
                source=source_str,
                target=target_str,
                data={"timestamp": props.get("timestamp", "")},
            )
        except Exception:
            return None


# Create a singleton instance for use throughout the application
age_graph_repository = AGEGraphRepository()
