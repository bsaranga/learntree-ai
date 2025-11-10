
from .base import Entity

class User(Entity):
    """
    User entity representing a system user.
    Inherits from BaseEntity to utilize UUID identity and domain events.
    """
    def __init__(self, sub, name, email, email_verified, picture, id = None):
        super().__init__(id)
        self.sub = sub
        self.name = name
        self.email = email
        self.email_verified = email_verified
        self.picture = picture