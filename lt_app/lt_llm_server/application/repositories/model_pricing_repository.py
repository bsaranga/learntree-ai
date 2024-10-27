"""
Repository implementation for AuditLog entity
"""
import logging
from typing import Any, List, Sequence
from psycopg import Cursor, Error
from core.entities.model_pricing import ModelPricing
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class ModelPricingRowFactory:
    """
    Factory class for creating ModelPricing objects from database rows
    """
    def __init__(self, cursor: Cursor[Any]):
        if cursor.description is not None:
            self.fields = [c.name for c in cursor.description]

    def __call__(self, values: Sequence[Any]):
        data = dict(zip(self.fields, values))
        return ModelPricing(
            model_pricing_id=data["model_pricing_id"],
            model=data["model"],
            currency=data["currency"],
            price_per_million_input_tokens=data["price_per_million_input_tokens"],
            price_per_million_input_batch_tokens=data["price_per_million_input_batch_tokens"],
            price_per_million_output_tokens=data["price_per_million_output_tokens"],
            price_per_million_output_batch_tokens=data["price_per_million_output_batch_tokens"],
            created_at=data["created_at"],
            updated_at=data["updated_at"]
        )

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

    async def get_all_model_pricing(self) -> List[ModelPricing]:
        """Gets all model pricing info"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=ModelPricingRowFactory) as cur:
                    model_pric_query = await cur.execute("SELECT * FROM \"model_pricing\"")
                    return await model_pric_query.fetchall()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving model pricing") from e
