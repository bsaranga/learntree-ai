"""
Operation Registry for event-driven coordination between background tasks.

This module provides a singleton registry that allows background tasks to:
1. Register operations with unique IDs
2. Wait for other operations to complete (with timeout)
3. Signal completion of operations with optional results

Primary use case: Chat init waiting for graph init to complete before
generating the auto-intro response.
"""

import asyncio
import logging
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Optional, Tuple

logger = logging.getLogger(__name__)


@dataclass
class OperationState:
    """State tracking for a registered operation."""
    event: asyncio.Event
    result: Any = None
    error: Optional[str] = None
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None


class OperationRegistry:
    """
    Event-driven coordination registry for background tasks.

    Enables tasks to wait for other operations without polling by using
    asyncio.Event for signaling. Operations are identified by string IDs.

    Usage:
        # In graph init task
        event = await registry.register_operation(f"graph_init:{graph_id}")
        # ... do work ...
        await registry.complete_operation(f"graph_init:{graph_id}", result=root_nodes)

        # In chat init task
        success, root_nodes = await registry.wait_for_operation(
            f"graph_init:{graph_id}",
            timeout=30.0
        )
    """

    def __init__(self):
        self._operations: dict[str, OperationState] = {}
        self._lock = asyncio.Lock()

    async def register_operation(self, operation_id: str) -> asyncio.Event:
        """
        Register a new operation with an asyncio.Event for signaling.

        If the operation already exists, returns the existing event.

        Args:
            operation_id: Unique identifier for the operation

        Returns:
            asyncio.Event that will be set when the operation completes
        """
        async with self._lock:
            if operation_id in self._operations:
                logger.debug(f"Operation {operation_id} already registered, returning existing event")
                return self._operations[operation_id].event

            event = asyncio.Event()
            self._operations[operation_id] = OperationState(event=event)
            logger.debug(f"Registered operation: {operation_id}")
            return event

    async def complete_operation(
        self,
        operation_id: str,
        result: Any = None
    ) -> bool:
        """
        Mark an operation as completed and signal all waiters.

        Args:
            operation_id: The operation to complete
            result: Optional result data to pass to waiters

        Returns:
            True if operation was found and completed, False if not found
        """
        async with self._lock:
            if operation_id not in self._operations:
                logger.warning(f"Cannot complete unknown operation: {operation_id}")
                return False

            state = self._operations[operation_id]
            state.result = result
            state.completed_at = datetime.now(timezone.utc)
            state.event.set()

            logger.debug(f"Completed operation: {operation_id}")
            return True

    async def fail_operation(
        self,
        operation_id: str,
        error: str
    ) -> bool:
        """
        Mark an operation as failed and signal all waiters.

        Args:
            operation_id: The operation that failed
            error: Error message describing the failure

        Returns:
            True if operation was found and marked failed, False if not found
        """
        async with self._lock:
            if operation_id not in self._operations:
                logger.warning(f"Cannot fail unknown operation: {operation_id}")
                return False

            state = self._operations[operation_id]
            state.error = error
            state.completed_at = datetime.now(timezone.utc)
            state.event.set()

            logger.warning(f"Failed operation {operation_id}: {error}")
            return True

    async def wait_for_operation(
        self,
        operation_id: str,
        timeout: float = 30.0
    ) -> Tuple[bool, Any]:
        """
        Wait for an operation to complete with timeout.

        If the operation doesn't exist yet, creates it and waits.

        Args:
            operation_id: The operation to wait for
            timeout: Maximum seconds to wait (default 30.0)

        Returns:
            Tuple of (success, result):
            - (True, result) if operation completed successfully
            - (False, error_message) if operation failed or timed out
        """
        # Get or create the operation
        async with self._lock:
            if operation_id not in self._operations:
                event = asyncio.Event()
                self._operations[operation_id] = OperationState(event=event)
                logger.debug(f"Created operation {operation_id} while waiting")
            state = self._operations[operation_id]

        # If already completed, return immediately
        if state.event.is_set():
            if state.error:
                return False, state.error
            return True, state.result

        # Wait for completion with timeout
        try:
            await asyncio.wait_for(state.event.wait(), timeout=timeout)

            if state.error:
                return False, state.error
            return True, state.result

        except asyncio.TimeoutError:
            logger.warning(f"Timeout waiting for operation: {operation_id}")
            return False, f"Operation {operation_id} timed out after {timeout}s"

    async def is_operation_complete(self, operation_id: str) -> bool:
        """
        Check if an operation has completed (success or failure).

        Args:
            operation_id: The operation to check

        Returns:
            True if completed, False if pending or not found
        """
        async with self._lock:
            if operation_id not in self._operations:
                return False
            return self._operations[operation_id].event.is_set()

    async def get_operation_result(self, operation_id: str) -> Tuple[Optional[Any], Optional[str]]:
        """
        Get the result of a completed operation without waiting.

        Args:
            operation_id: The operation to get results for

        Returns:
            Tuple of (result, error) - one will be None
        """
        async with self._lock:
            if operation_id not in self._operations:
                return None, "Operation not found"

            state = self._operations[operation_id]
            if not state.event.is_set():
                return None, "Operation not complete"

            return state.result, state.error

    async def cleanup_operation(self, operation_id: str) -> bool:
        """
        Remove an operation from the registry.

        Should be called after the operation result is no longer needed.

        Args:
            operation_id: The operation to remove

        Returns:
            True if removed, False if not found
        """
        async with self._lock:
            if operation_id in self._operations:
                del self._operations[operation_id]
                logger.debug(f"Cleaned up operation: {operation_id}")
                return True
            return False

    async def cleanup_stale_operations(self, max_age_seconds: float = 300.0) -> int:
        """
        Remove operations older than max_age_seconds.

        Args:
            max_age_seconds: Maximum age in seconds before cleanup

        Returns:
            Number of operations cleaned up
        """
        now = datetime.now(timezone.utc)
        cleaned = 0

        async with self._lock:
            to_remove = []
            for op_id, state in self._operations.items():
                age = (now - state.created_at).total_seconds()
                if age > max_age_seconds:
                    to_remove.append(op_id)

            for op_id in to_remove:
                del self._operations[op_id]
                cleaned += 1

        if cleaned > 0:
            logger.info(f"Cleaned up {cleaned} stale operations")

        return cleaned


# Singleton instance
_operation_registry: Optional[OperationRegistry] = None


def get_operation_registry() -> OperationRegistry:
    """Get the singleton OperationRegistry instance."""
    global _operation_registry
    if _operation_registry is None:
        _operation_registry = OperationRegistry()
    return _operation_registry
