from abc import ABC, abstractmethod
from application.dtos.persistence.auditlog_dto import AuditLogDto

class IAuditLogRepository(ABC):
    @abstractmethod
    async def save_auditlog(self, auditlog: AuditLogDto) -> AuditLogDto:
        raise NotImplementedError
    
    @abstractmethod
    async def get_usage_by_user(self, user_id: str) -> float:
        raise NotImplementedError