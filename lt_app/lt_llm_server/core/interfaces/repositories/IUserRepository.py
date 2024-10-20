from abc import ABC, abstractmethod

class IUserRepository(ABC):
    @abstractmethod
    async def get_user_by_email(self, email:str):
        raise NotImplementedError