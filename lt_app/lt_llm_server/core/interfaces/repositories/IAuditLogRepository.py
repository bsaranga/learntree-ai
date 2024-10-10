from abc import ABC, abstractmethod
from application.dtos.auditlog_dto import AuditLogDto

class IAuditLogRepository(ABC):
    @abstractmethod
    def save_auditlog(self, auditlog: AuditLogDto) -> AuditLogDto:
        raise NotImplementedError