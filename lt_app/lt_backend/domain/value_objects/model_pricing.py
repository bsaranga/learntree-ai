from dataclasses import dataclass

@dataclass(frozen=True)
class ModelPricing:
    """
    Value Object representing pricing information for a specific LLM model.
    All prices are expressed in USD.
    """
    model: str
    price_per_million_input_batch_tokens: float
    price_per_million_input_tokens: float
    price_per_million_output_batch_tokens: float
    price_per_million_output_tokens: float

    def price_for_input_tokens(self, token_count: int) -> float:
        """Calculate USD price for a given number of input tokens."""
        if token_count < 0:
            raise ValueError("Token count cannot be negative.")
        return (self.price_per_million_input_tokens / 1_000_000) * token_count

    def price_for_output_tokens(self, token_count: int) -> float:
        """Calculate USD price for a given number of output tokens."""
        if token_count < 0:
            raise ValueError("Token count cannot be negative.")
        return (self.price_per_million_output_tokens / 1_000_000) * token_count

    def price_for_input_batches(self, batch_count: int) -> float:
        """Calculate USD price for a given number of input batches."""
        if batch_count < 0:
            raise ValueError("Batch count cannot be negative.")
        return (self.price_per_million_input_batch_tokens / 1_000_000) * batch_count

    def price_for_output_batches(self, batch_count: int) -> float:
        """Calculate USD price for a given number of output batches."""
        if batch_count < 0:
            raise ValueError("Batch count cannot be negative.")
        return (self.price_per_million_output_batch_tokens / 1_000_000) * batch_count
