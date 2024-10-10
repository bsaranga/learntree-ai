import logging
from application.dtos.auditlog_dto import AuditLogDto
from core.interfaces.repositories.IAuditLogRepository import IAuditLogRepository
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class AuditLogRepository(IAuditLogRepository):
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider()

    async def save_auditlog(self, auditlog: AuditLogDto) -> AuditLogDto:
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        "INSERT INTO \"AuditLog\" VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                        (
                            auditlog.id, auditlog.user_id, auditlog.input_tokens, 
                            auditlog.llm_run_id, auditlog.model_name, auditlog.output_tokens, 
                            auditlog.system_fingerprint, auditlog.created_at
                        )
                    )
            except Exception as e:
                await conn.rollback()
                logging.error(f"An error occurred: {e}")