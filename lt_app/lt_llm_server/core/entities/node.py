"""
Node entity class
"""
from common.baseentity import GraphEntity


class Node(GraphEntity):
    """ Node entity class """
    def __init__(self, name:str, cmap_id:str, data:str, node_id:str = None):
        super().__init__(node_id)
        self.name = name
        self.cmap_id = cmap_id
        self.data = data

    def __str__(self):
        return f"Node(name={self.name}, cmap_id={self.cmap_id}, data={self.data}, node_id={self.entity_id})" # pylint: disable=line-too-long
