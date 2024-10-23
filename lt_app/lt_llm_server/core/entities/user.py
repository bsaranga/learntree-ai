"""
User Entity
"""
from datetime import datetime
from common.baseentity import BaseEntity

class User(BaseEntity):
    """
    User Entity
    """
    def __init__(
            self,
            name:str,
            email:str,
            image:str,
            user_id:str=None,
            password_hash:str=None,
            created_at:datetime=None,
            updated_at:datetime=None
        ):

        super().__init__(user_id, created_at, updated_at)
        self.name = name
        self.email = email
        self.image = image
        self.password_hash = password_hash
