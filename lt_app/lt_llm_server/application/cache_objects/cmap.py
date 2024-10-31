"""Contains cache objects related to concept maps"""

class CMapProgressCacheObject:
    """Cache object for storing the progress of a cmap"""
    def __init__(self, cmap_id: str, progress: int):
        self.cmap_id = cmap_id
        self.progress = progress

    def set_progress(self, progress: int):
        """Set the progress of the cmap"""
        self.progress = progress

    def __hash__(self):
        """Return the hash based on cmap_id"""
        return hash(self.cmap_id)

    def __eq__(self, other):
        """Check equality based on cmap_id"""
        if isinstance(other, CMapProgressCacheObject):
            return self.cmap_id == other.cmap_id
        return False
