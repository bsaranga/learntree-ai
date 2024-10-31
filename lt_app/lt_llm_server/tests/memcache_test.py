"""
Test module for testing the in-memory cache
"""
import unittest

from application.services.memcache_service import MemCacheService

class MemCacheTest(unittest.TestCase):
    """
    Test all utilities here
    """
    def test_cmap_progress_object_is_replaced(self):
        """Test if cmap progress object is replaced"""

        mem_cache_service = MemCacheService()
        mem_cache_service.set_cmap_progress("90sfd8f0s9uf", 10)
        mem_cache_service.set_cmap_progress("90sfd8f0s9uf", 20)
        mem_cache_service.set_cmap_progress("90sfd8f0s9uf", 30)
        mem_cache_service.set_cmap_progress("90sfd8f0s9uf", 40)
        self.assertEqual(len(mem_cache_service.reg.cmap_progress_registry), 1)

    def test_cmap_progress_object_are_not_jumbled(self):
        """Test if cmap progress object are not jumbled"""

        mem_cache_service = MemCacheService()
        mem_cache_service.set_cmap_progress("s89d79s8d", 10)
        mem_cache_service.set_cmap_progress("a97d9a8shd", 20)
        mem_cache_service.set_cmap_progress("s89d79s8d", 20)
        mem_cache_service.set_cmap_progress("s89d79s8d", 30)
        mem_cache_service.set_cmap_progress("a97d9a8shd", 30)
        mem_cache_service.set_cmap_progress("s4dfs54fr5", 30)
        mem_cache_service.set_cmap_progress("8s7dv9td78v", 40)
        mem_cache_service.set_cmap_progress("s4dfs54fr5", 40)
        mem_cache_service.set_cmap_progress("8s7dv9td78v", 50)
        mem_cache_service.set_cmap_progress("s4dfs54fr5", 50)
        mem_cache_service.set_cmap_progress("8s7dv9td78v", 60)
        mem_cache_service.set_cmap_progress("8s7dv9td78v", 70)

        self.assertEqual(len(mem_cache_service.reg.cmap_progress_registry), 4)
        mem_cache_service.reg.cmap_progress_registry = []

    def test_cmap_progress_object_is_retrieved(self):
        """Test if cmap progress object is retrieved"""

        mem_cache_service = MemCacheService()
        mem_cache_service.set_cmap_progress("80s9df80s9fu", 10)

        self.assertEqual(mem_cache_service.get_cmap_progress("80s9df80s9fu"), 10)
        mem_cache_service.reg.cmap_progress_registry = []

    def test_cmap_progress_object_has_final_progress_value(self):
        """Test if cmap progress object has final progress value"""

        mem_cache_service = MemCacheService()
        mem_cache_service.set_cmap_progress("s87dv89sdv09v", 10)
        mem_cache_service.set_cmap_progress("s87dv89sdv09v", 20)
        mem_cache_service.set_cmap_progress("s87dv89sdv09v", 30)
        mem_cache_service.set_cmap_progress("s87dv89sdv09v", 40)

        self.assertEqual(mem_cache_service.get_cmap_progress("s87dv89sdv09v"), 40)
        mem_cache_service.reg.cmap_progress_registry = []
