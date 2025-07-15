from enum import Enum

class EventType(str, Enum):
    """
    Type of the event
    """
    status = 'status'
    create_node = 'create_node'
    update_node = 'update_node'
    delete_node = 'delete_node'
    create_edge = 'create_edge'
    update_edge = 'update_edge'
    delete_edge = 'delete_edge'