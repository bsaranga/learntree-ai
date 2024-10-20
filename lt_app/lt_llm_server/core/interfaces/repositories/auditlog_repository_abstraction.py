"""
Abstraction for AuditLog Repository
"""
from abc import ABC, abstractmethod
from core.entities.auditlog import AuditLog

class IAuditLogRepository(ABC):
    """
    Interface for AuditLog Repository
    """
    @abstractmethod
    async def save_auditlog(self, user_id: str, auditlog: AuditLog) -> AuditLog:
        """
        Save auditlog to the database
        """
        raise NotImplementedError

    @abstractmethod
    async def get_usage_by_user(self, user_id: str) -> float:
        """
        Get the usage of the user
        """
        raise NotImplementedError
