from abc import ABC, abstractmethod


class UserRepositor(ABC):
    
    @abstractmethod
    def get_user(self, user_id: int):
        pass