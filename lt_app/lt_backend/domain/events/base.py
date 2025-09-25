from datetime import datetime, timezone

class DomainEvent:
    def __init__(self):
        self.occurred_on = datetime.now(timezone.utc)