#pylint: disable=line-too-long
"""
MemCacheService class
"""
import logging
from typing import List
from core.entities.model_pricing import ModelPricing
from application.repositories.model_pricing_repository import ModelPricingRepository

class CacheRegister():
    """Maintains known cache references"""
    def __init__(self):
        self.model_cache: List[ModelPricing] = []

class MemCacheService():
    """
    This is where we manage the cache for the application.
    """
    instance = None

    def __new__(cls, *args, **kwargs):
        if not cls.instance:
            cls.instance = super(MemCacheService, cls).__new__(cls, *args, **kwargs)
        return cls.instance

    def __init__(self):
        if not hasattr(self, 'reg'):
            self.reg = CacheRegister()

    async def initialize_model_pricing_cache(self):
        """
        Add a model pricing to the cache.
        """
        model_pricing_repo = ModelPricingRepository()
        model_pricing = await model_pricing_repo.get_all_model_pricing()
        self.reg.model_cache.extend(model_pricing)
        logging.info("Model pricing cache initialized with %d entries", len(self.reg.model_cache))

    @staticmethod
    def get_model_pricing_cache():
        """
        Get the model pricing from the cache.
        """
        if MemCacheService.instance is not None:
            return MemCacheService.instance.reg.model_cache
        else:
            raise RuntimeError("MemCacheService has not been initialized")
