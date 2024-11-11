"""
Repository implementation for AuditLog entity
"""
import logging
from psycopg import Error
from core.entities.auditlog import AuditLog
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider
from infrastructure.database.syncpoolprovider import SyncConnectionPoolProvider

class AuditLogRepository():
    """
    This class implements the IAuditLogRepository interface
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance
        self.sync_pool_provider = SyncConnectionPoolProvider._instance

    def save_auditlog_sync(self, user_id: str, auditlog: AuditLog) -> AuditLog:
        """Saves audit log"""

        if self.sync_pool_provider is None:
            raise RuntimeError("Connection pool provider is not initialized")

        try:
            connection = self.sync_pool_provider.get_connection()
            with connection.cursor() as cur:
                cur.execute(
                    """insert into \"audit_log\" (\
                    \"audit_log_id\", \
                    \"fk_user_id\", \
                    \"input_tokens\", \
                    \"llm_run_id\", \
                    \"model\", \
                    \"output_tokens\", \
                    \"system_fingerprint\", \
                    \"created_at\") values \
                    (%s, %s, %s, %s, %s, %s, %s, %s)""",
                    (
                        auditlog.entity_id,
                        user_id,
                        auditlog.input_tokens,
                        auditlog.llm_run_id,
                        auditlog.model_name,
                        auditlog.output_tokens,
                        auditlog.system_fingerprint,
                        auditlog.created_at
                    )
                )
                connection.commit()
        except Error as e:
            connection.rollback()
            logging.error("An error occurred: %s", e)
            raise RuntimeError("An error occurred while saving audit log") from e
        finally:
            self.sync_pool_provider.put_connection(connection)

    async def save_auditlog(self, user_id: str, auditlog: AuditLog) -> AuditLog:
        """Saves audit log"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """insert into \"audit_log\" (\
                        \"audit_log_id\", \
                        \"fk_user_id\", \
                        \"input_tokens\", \
                        \"llm_run_id\", \
                        \"model\", \
                        \"output_tokens\", \
                        \"system_fingerprint\", \
                        \"created_at\") values \
                        (%s, %s, %s, %s, %s, %s, %s, %s)""",
                        (
                            auditlog.entity_id,
                            user_id,
                            auditlog.input_tokens,
                            auditlog.llm_run_id,
                            auditlog.model_name,
                            auditlog.output_tokens,
                            auditlog.system_fingerprint,
                            auditlog.created_at
                        )
                    )
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while saving audit log") from e

    async def get_usage_by_user(self, user_id: str) -> float:
        """Gets usage by user"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    usage = await cur.execute(
                        """select total_cost from public.get_user_costs as c \
                        where c.\"fk_user_id\" = %s""",
                        (user_id,)
                    )
                    res = await usage.fetchone()
                    if res is None:
                        return 0.0
                    return float(res[0])
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving usage by user") from e
