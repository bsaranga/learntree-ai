#pylint: disable=line-too-long
"""
MemCacheService class
"""
import logging
from typing import List
from core.entities.model_pricing import ModelPricing
from application.cache_objects.cmap import CMapProgressCacheObject
from application.repositories.model_pricing_repository import ModelPricingRepository

logging.basicConfig(level=logging.INFO)

class CacheRegister():
    """Maintains known cache references"""
    def __init__(self):
        self.model_cache: List[ModelPricing] = []
        self.cmap_progress_registry: List[CMapProgressCacheObject] = []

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
        return MemCacheService.instance.reg.model_cache

    @staticmethod
    def set_cmap_progress(cmap_id: str, progress: int):
        """
        Set the progress of a cmap in the cache.
        """
        cmap_progress = CMapProgressCacheObject(cmap_id, progress)
        for i, existing_cmap in enumerate(MemCacheService.instance.reg.cmap_progress_registry):
            if existing_cmap.cmap_id == cmap_id:
                MemCacheService.instance.reg.cmap_progress_registry[i] = cmap_progress
                break
        else:
            MemCacheService.instance.reg.cmap_progress_registry.append(cmap_progress)

    @staticmethod
    def get_cmap_progress(cmap_id: str):
        """
        Get the progress of a cmap from the cache.
        """
        for cmap in MemCacheService.instance.reg.cmap_progress_registry:
            if cmap.cmap_id == cmap_id:
                return cmap.progress
        return None

    @staticmethod
    def has_cmap_progress(cmap_id: str):
        """
        Check if the cmap has progress in the cache.
        """
        return any(
            cmap.cmap_id == cmap_id for cmap in MemCacheService.instance.reg.cmap_progress_registry
        )

    @staticmethod
    def remove_cmap_progress(cmap_id: str):
        """
        Remove the cmap progress from the cache.
        """
        MemCacheService.instance.reg.cmap_progress_registry = [
            cmap for cmap in MemCacheService.instance.reg.cmap_progress_registry if cmap.cmap_id != cmap_id
        ]
        logging.log(logging.INFO, "Evicted cache on cmap_id: %s", cmap_id)
