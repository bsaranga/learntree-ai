"""
Edge entity class
"""
from common.baseentity import GraphEntity

class Edge(GraphEntity):
    """ Edge entity class """
    def __init__(self, from_node:str, to_node:str, cmap_id:str, data:str, edge_id:str = None):
        super().__init__(edge_id)
        self.from_node = from_node
        self.to_node = to_node
        self.cmap_id = cmap_id
        self.data = data

    def __str__(self):
        return f"Edge: {self.from_node} -> {self.to_node}"
