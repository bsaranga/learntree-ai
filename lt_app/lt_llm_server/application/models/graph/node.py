from pydantic import BaseModel, ConfigDict, Field

class NodeData(BaseModel):
    """
    Additional data associated with the node
    """

    model_config = ConfigDict(
        extra='allow',
    )
    name: str
    incoming: float
    outgoing: float
    type: str  # Using str for simplicity; can be replaced with an Enum if needed
    timestamp: str

class Node(BaseModel):
    model_config = ConfigDict(
        extra='allow',
    )
    id: str = Field(..., description='Unique identifier for the node')
    name: str = Field(..., description='Name of the node')
    data: NodeData = Field(..., description='Additional data associated with the node')