"""
Model Pricing Entity
"""
from datetime import datetime
from common.baseentity import BaseEntity


class ModelPricing(BaseEntity):
    """
    ModelPricing Entity
    """

    def __init__(
        self,
        model: str,
        currency: str,
        price_per_million_input_tokens: float,
        price_per_million_output_tokens: float,
        price_per_million_input_batch_tokens: float,
        price_per_million_output_batch_tokens: float,
        model_pricing_id: str = None,
        created_at: datetime = None,
        updated_at: datetime = None
      ):

        super().__init__(model_pricing_id, created_at, updated_at)

        self.model: str = model
        self.currency: str = currency
        self.price_per_million_input_tokens: float = price_per_million_input_tokens
        self.price_per_million_output_tokens: float = price_per_million_output_tokens
        self.price_per_million_input_batch_tokens: float = price_per_million_input_batch_tokens
        self.price_per_million_output_batch_tokens: float = price_per_million_output_batch_tokens
