"""
Model pricing service for calculating LLM usage costs.
Fetches pricing from database and calculates costs based on token usage.
"""
from decimal import Decimal
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.generated import ModelPricings


class ModelPricingService:
    """
    Service for fetching model pricing and calculating LLM usage costs.
    """

    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_pricing(self, model_name: str) -> Optional[ModelPricings]:
        """
        Fetch pricing information for a specific model.

        Args:
            model_name: The name of the model (e.g., "openai/gpt-oss-20b")

        Returns:
            ModelPricings entity if found, None otherwise
        """
        result = await self.session.execute(
            select(ModelPricings).where(ModelPricings.ModelName == model_name)
        )
        return result.scalar_one_or_none()

    async def calculate_cost(
        self,
        model_name: str,
        input_tokens: int,
        output_tokens: int,
    ) -> Decimal:
        """
        Calculate the cost for a given model and token usage.

        Args:
            model_name: The name of the model
            input_tokens: Number of input tokens consumed
            output_tokens: Number of output tokens generated

        Returns:
            Total cost in USD as a Decimal. Returns 0 if model pricing not found.
        """
        pricing = await self.get_pricing(model_name)

        if pricing is None:
            return Decimal("0")

        # Calculate cost: (tokens / 1,000,000) * price_per_million
        input_cost = (Decimal(input_tokens) / Decimal("1000000")) * pricing.InputPricePerMillionTokens
        output_cost = (Decimal(output_tokens) / Decimal("1000000")) * pricing.OutputPricePerMillionTokens

        return input_cost + output_cost
