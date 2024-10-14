from abc import ABC, abstractmethod
from core.entities.auditlog import AuditLog

class IAuditLogRepository(ABC):
    @abstractmethod
    async def save_auditlog(self, user_id: str, auditlog: AuditLog) -> AuditLog:
        raise NotImplementedError
    
    @abstractmethod
    async def get_usage_by_user(self, user_id: str) -> float:
        raise NotImplementedError