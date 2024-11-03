"""
This module contains the Celery tasks that are used to perform background work.
"""

import time
from celery import Task
from .celery_worker import app

@app.task(bind=True)
def run_bg_task(self: Task, cmap_id: str):
    """Sets task progres in bg"""
    progress = 0

    while progress < 100:
        progress += 10  # Simulate progress increment
        self.update_state(state="PROGRESS", meta={"progress": progress})
        time.sleep(1)

    return "TASK DONE"
