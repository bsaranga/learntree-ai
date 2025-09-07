import hashlib
from enum import Enum
import json

class NodeType(Enum):
    """
        Enumeration for different types of nodes in the graph.
    """
    STATIC_ROOT = "static_root"
    ROOT = "root"
    LEAF = "leaf"
    SHARED = "shared"
    HUB = "hub"
    SINK = "sink"

class NodeData:
    """
    Additional data associated with the node
    """
    def __init__(self, name: str, incoming: float, outgoing: float, type: NodeType, timestamp: str) -> None:
        self.name = name
        self.incoming = incoming
        self.outgoing = outgoing
        self.type = type
        self.timestamp = timestamp
        
    def __repr__(self) -> str:
        return json.dumps({
            "name": self.name,
            "incoming": self.incoming,
            "outgoing": self.outgoing,
            "type": self.type.value,
            "timestamp": self.timestamp
        })

class Node:
    """
        Represents a node in the graph with an ID, name, and associated data.
    """
    def __init__(self, name: str, data: NodeData) -> None:
        self.name = name
        self.data = data
        self.id = hashlib.sha256(self.name.encode("utf-8")).hexdigest()
        
    def __str__(self) -> str:
        return self.name
    
    def __repr__(self) -> str:
        return self.__str__()
        
class Edge:
    """
        Represents an edge in the graph connecting two nodes.
    """
    def __init__(self, source: Node, target: Node) -> None:
        self.source = source
        self.target = target
        self.id = hashlib.sha256(f"{source.name}-{target.name}".encode("utf-8")).hexdigest()
        self.data = EdgeData()
        
class EdgeData:
    """
        Additional data associated with the edge.
    """
    def __init__(self, weight: float = 1.0) -> None:
        self.weight = weight
        
    def __repr__(self) -> str:
        return json.dumps({"weight": self.weight})
        
class ConceptMap:
    def __init__(self, title: str, domains: list[str], nodes: list[Node], edges: list[Edge]) -> None:
        self.title: str = title
        self.domains: list[str] = domains
        self.nodes: list[Node] = nodes
        self.edges: list[Edge] = edges