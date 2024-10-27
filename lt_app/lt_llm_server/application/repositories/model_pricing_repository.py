"""
Repository implementation for AuditLog entity
"""
import logging
from psycopg import Error
from core.entities.model_pricing import ModelPricing
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class ModelPricingRepository():
    """
    Contains methods for saving and retrieving model pricing information
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def save_model_pricing(self, model_pricing: ModelPricing) -> None:
        """Saves model pricing information"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """insert into \"model_pricing\" (\
                        \"model_pricing_id\", \
                        \"model\", \
                        \"currency\", \
                        \"price_per_million_input_tokens\", \
                        \"price_per_million_input_batch_tokens\", \
                        \"price_per_million_output_tokens\", \
                        \"price_per_million_output_batch_tokens\", \
                        \"created_at\", \
                        \"updated_at\") \
                        values
                        (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                        (
                            model_pricing.entity_id,
                            model_pricing.model,
                            model_pricing.currency,
                            model_pricing.price_per_million_input_tokens,
                            model_pricing.price_per_million_input_batch_tokens,
                            model_pricing.price_per_million_output_tokens,
                            model_pricing.price_per_million_output_batch_tokens,
                            model_pricing.created_at,
                            model_pricing.updated_at
                        )
                    )
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while saving model pricing info") from e

    async def check_model_availability(self, model_name: str) -> bool:
        """
        Check if the Gen AI model is available.
        """
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    model_avail = await cur.execute(
                        """select exists \
                        ( select 1 as does_exist from \"model_pricing\" where model = %s )""",
                        (model_name,)
                    )
                    res = await model_avail.fetchone()
                    return bool(res[0])
            except Exception as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while checking model availability") from e
