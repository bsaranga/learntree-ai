import uuid
from typing import List, Optional
from ..events.base import DomainEvent


class Entity:
    def __init__(self, id: Optional[str] = None):
        if id is not None:
            self.id = id
        else:
            self.id = str(uuid.uuid4())
        self.domain_events: List[DomainEvent] = []

    def add_domain_event(self, event: DomainEvent):
        self.domain_events.append(event)

    def clear_domain_events(self):
        self.domain_events.clear()

    def __hash__(self):
        return hash(str(self.id))
    
    def __eq__(self, other):
        return isinstance(other, self.__class__) and self.id == other.id