import unittest
from core.entities.AuditLog import AuditLog
from application.dtos.auditlog_dto import AuditLogDto

class DTO(unittest.TestCase):
    
    def test_dto_id_is_not_null_via_constructor(self):
        audit_log_dot = AuditLogDto("09sd8fusofi", 10, "09sd7f0s8yfou", "gpt-4o", 20, "s9d7f9s8yfh9soudfhskf")
        
        self.assertNotEqual(audit_log_dot.id, "")
        self.assertIsNotNone(audit_log_dot.id)
    
    def test_dto_id_is_not_null_via_entity(self):
        audit_log_entity = AuditLog("09sd8fusofi", 10, "09sd7f0s8yfou", "gpt-4o", 20, "s9d7f9s8yfh9soudfhskf")
        audit_log_dot = AuditLogDto.from_entity(audit_log_entity)

        self.assertNotEqual(audit_log_dot.id, "")
        self.assertIsNotNone(audit_log_dot.id)
    