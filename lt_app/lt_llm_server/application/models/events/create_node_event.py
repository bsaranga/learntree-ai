from pydantic import BaseModel
from application.models.graph.node import Node


class CreateNodeEventPayload(BaseModel):
    node: Node
    parentId: str | None = None