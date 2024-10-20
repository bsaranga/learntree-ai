from abc import ABC, abstractmethod

from core.entities.user import User

class IUserRepository(ABC):
    @abstractmethod
    async def get_user_by_email(self, email:str) -> User:
        raise NotImplementedError