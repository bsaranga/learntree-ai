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
        pass
