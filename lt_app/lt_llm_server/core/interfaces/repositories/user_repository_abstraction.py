"""
Abstraction for user repository
"""
from abc import ABC, abstractmethod
from core.entities.user import User

class IUserRepository(ABC):
    """
    Interface for user repository
    """
    @abstractmethod
    async def get_user_by_email(self, email:str) -> User:
        """
        Get user by email
        """
        raise NotImplementedError

    @abstractmethod
    async def add_user(self, user:User) -> None:
        """
        Add a new user
        """
        raise NotImplementedError
