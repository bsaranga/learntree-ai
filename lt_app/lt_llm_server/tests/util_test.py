"""
Test module for testing the common utilities.
"""
import unittest

from presentation.utils.common import url_path_matcher

class CommonUtilityTests(unittest.TestCase):
    """
    Test all utilities here
    """
    def test_match_url(self):
        """Match URL paths with regex patterns"""
        path: str = "/cmap"
        pattern: str = r"/cmap(/[\w]+)?"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_match_url_with_id(self):
        """Match URL paths with regex patterns"""
        path: str = "/cmap/09fsud0fhhs"
        pattern: str = r"/cmap(/[\w]+)?"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_fixed_url(self):
        """Match URL paths with regex patterns"""
        path: str = "/openapi.json"
        pattern: str = r"/openapi.json"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_fixed_url_with_params(self):
        """Match URL paths with regex patterns"""
        path: str = "/user?email=bsaranga@gmail.com"
        pattern: str = r"/user(\?.*)?"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_fixed_url_with_mult_params(self):
        """Match URL paths with regex patterns"""
        path: str = "/user?email=bsaranga@gmail.com&name=Saranga"
        pattern: str = r"/user(\?.*)?"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_fixed_url_with_any_path_and_param(self):
        """Match URL paths with regex patterns"""
        path: str = "/dev/memcache"
        pattern: str = r"/dev(/[\w]+)?(\?.*)?"
        self.assertTrue(url_path_matcher(path, pattern))
