"""
This module contains the Celery tasks that are used to perform background work.
"""

from .celery_worker import app

@app.task
def add(x, y):
    """Add two numbers together."""
    return x + y

@app.task
def mul(x, y):
    """Multiply two numbers together."""
    return x * y

@app.task
def xsum(numbers):
    """Sum a list of numbers."""
    return sum(numbers)
