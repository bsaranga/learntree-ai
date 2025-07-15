from collections.abc import Iterable
from application.models.graph.graph_models import Node


class CreateNodeEventPayload:
    def __init__(self, node: Node, parentId: str | None = None):
        self.node = node
        self.parentId = parentId