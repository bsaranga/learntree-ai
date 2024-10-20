"""
Repository implementation for AuditLog entity
"""
import logging
from core.entities.auditlog import AuditLog
from core.interfaces.repositories.auditlog_repository_abstraction import IAuditLogRepository
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class AuditLogRepository(IAuditLogRepository):
    """
    This class implements the IAuditLogRepository interface
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def save_auditlog(self, user_id: str, auditlog: AuditLog) -> AuditLog:
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        "INSERT INTO \"AuditLog\" VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                        (
                            auditlog.id, user_id, auditlog.input_tokens,
                            auditlog.llm_run_id, auditlog.model_name, auditlog.output_tokens,
                            auditlog.system_fingerprint, auditlog.created_at
                        )
                    )
            except Exception as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)

    async def get_usage_by_user(self, user_id: str) -> float:
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    usage = await cur.execute(
                        "select total_cost from public.get_user_costs as c where c.\"userId\" = %s", 
                        (user_id,)
                    )
                    res = await usage.fetchone()
                    if res is None:
                        return 0.0
                    return float(res[0])
            except Exception as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
