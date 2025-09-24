import uuid
from typing import List
from datetime import datetime, timezone

class DomainEvent:
    def __init__(self):
        self.occurred_on = datetime.now(timezone.utc)

class Entity:
    def __init__(self, id: uuid.UUID = None):
        if id is not None:
            self.id = id
        else:
            self.id = uuid.uuid4()
        self.domain_events: List[DomainEvent] = []

    def add_domain_event(self, event: DomainEvent):
        self.domain_events.append(event)

    def clear_domain_events(self):
        self.domain_events.clear()

    def __hash__(self):
        return hash(str(self.id))
    
    def __eq__(self, other):
        return isinstance(other, self.__class__) and self.id == other.id