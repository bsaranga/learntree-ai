"""High-level WebSocket service for sending real-time updates from anywhere in the application."""

import logging
from typing import Any, Optional

from app.core.websocket_manager import get_websocket_manager, WebSocketManager
from app.services.schemas.websocket import (
    WSNotification,
    WSProgress,
    WSDataUpdate,
    WSError,
    NotificationLevel,
)

logger = logging.getLogger(__name__)


class WebSocketService:
    """
    High-level service for sending WebSocket messages.

    This service provides a clean API for other parts of the application
    to send real-time updates to connected clients. It can be used from
    routes, services, background tasks, or anywhere else in the application.

    Usage:
        from app.services.websocket_service import get_websocket_service

        ws_service = get_websocket_service()
        await ws_service.notify_success(client_id, "Operation completed!")
    """

    def __init__(self, manager: Optional[WebSocketManager] = None):
        self._manager = manager or get_websocket_manager()

    # -------------------------------------------------------------------------
    # Notification Methods
    # -------------------------------------------------------------------------

    async def notify(
        self,
        client_id: str,
        message: str,
        level: NotificationLevel = NotificationLevel.INFO,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a notification to a specific client."""
        notification = WSNotification(
            level=level,
            title=title,
            message=message,
            correlation_id=correlation_id,
        )
        return await self._manager.send_to_client(client_id, notification)

    async def notify_info(
        self,
        client_id: str,
        message: str,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send an info notification."""
        return await self.notify(
            client_id, message, NotificationLevel.INFO, title, correlation_id
        )

    async def notify_success(
        self,
        client_id: str,
        message: str,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a success notification."""
        return await self.notify(
            client_id, message, NotificationLevel.SUCCESS, title, correlation_id
        )

    async def notify_warning(
        self,
        client_id: str,
        message: str,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a warning notification."""
        return await self.notify(
            client_id, message, NotificationLevel.WARNING, title, correlation_id
        )

    async def notify_error(
        self,
        client_id: str,
        message: str,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send an error notification."""
        return await self.notify(
            client_id, message, NotificationLevel.ERROR, title, correlation_id
        )

    async def broadcast_notification(
        self,
        message: str,
        level: NotificationLevel = NotificationLevel.INFO,
        title: Optional[str] = None,
    ) -> int:
        """Broadcast a notification to all connected clients."""
        notification = WSNotification(level=level, title=title, message=message)
        return await self._manager.broadcast(notification)

    async def notify_channel(
        self,
        channel: str,
        message: str,
        level: NotificationLevel = NotificationLevel.INFO,
        title: Optional[str] = None,
    ) -> int:
        """Send a notification to all clients subscribed to a channel."""
        notification = WSNotification(level=level, title=title, message=message)
        return await self._manager.send_to_channel(channel, notification)

    # -------------------------------------------------------------------------
    # Progress Methods
    # -------------------------------------------------------------------------

    async def send_progress(
        self,
        client_id: str,
        operation_id: str,
        operation_name: str,
        progress: float,
        status: str = "in_progress",
        details: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a progress update for a long-running operation."""
        msg = WSProgress(
            operation_id=operation_id,
            operation_name=operation_name,
            progress=progress,
            status=status,
            details=details,
            correlation_id=correlation_id,
        )
        return await self._manager.send_to_client(client_id, msg)

    async def send_progress_started(
        self,
        client_id: str,
        operation_id: str,
        operation_name: str,
        details: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Mark an operation as started (0% progress)."""
        return await self.send_progress(
            client_id=client_id,
            operation_id=operation_id,
            operation_name=operation_name,
            progress=0,
            status="in_progress",
            details=details,
            correlation_id=correlation_id,
        )

    async def send_progress_complete(
        self,
        client_id: str,
        operation_id: str,
        operation_name: str,
        details: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Mark an operation as complete (100% progress)."""
        return await self.send_progress(
            client_id=client_id,
            operation_id=operation_id,
            operation_name=operation_name,
            progress=100,
            status="completed",
            details=details,
            correlation_id=correlation_id,
        )

    async def send_progress_failed(
        self,
        client_id: str,
        operation_id: str,
        operation_name: str,
        details: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Mark an operation as failed."""
        return await self.send_progress(
            client_id=client_id,
            operation_id=operation_id,
            operation_name=operation_name,
            progress=0,
            status="failed",
            details=details,
            correlation_id=correlation_id,
        )

    # -------------------------------------------------------------------------
    # Data Update Methods
    # -------------------------------------------------------------------------

    async def send_data_update(
        self,
        client_id: str,
        resource_type: str,
        resource_id: str,
        action: str,
        data: Optional[dict[str, Any]] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a data update to a specific client."""
        msg = WSDataUpdate(
            resource_type=resource_type,
            resource_id=resource_id,
            action=action,
            data=data,
            correlation_id=correlation_id,
        )
        return await self._manager.send_to_client(client_id, msg)

    async def broadcast_data_update(
        self,
        resource_type: str,
        resource_id: str,
        action: str,
        data: Optional[dict[str, Any]] = None,
    ) -> int:
        """Broadcast a data update to all connected clients."""
        msg = WSDataUpdate(
            resource_type=resource_type,
            resource_id=resource_id,
            action=action,
            data=data,
        )
        return await self._manager.broadcast(msg)

    async def send_to_channel(
        self,
        channel: str,
        resource_type: str,
        resource_id: str,
        action: str,
        data: Optional[dict[str, Any]] = None,
    ) -> int:
        """Send a data update to all clients subscribed to a channel."""
        msg = WSDataUpdate(
            resource_type=resource_type,
            resource_id=resource_id,
            action=action,
            data=data,
        )
        return await self._manager.send_to_channel(channel, msg)

    # -------------------------------------------------------------------------
    # Error Methods
    # -------------------------------------------------------------------------

    async def send_error(
        self,
        client_id: str,
        code: str,
        message: str,
        details: Optional[dict[str, Any]] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send an error message to a specific client."""
        msg = WSError(
            code=code,
            message=message,
            details=details,
            correlation_id=correlation_id,
        )
        return await self._manager.send_to_client(client_id, msg)

    # -------------------------------------------------------------------------
    # Utility Methods
    # -------------------------------------------------------------------------

    def is_client_connected(self, client_id: str) -> bool:
        """Check if a client is currently connected."""
        return self._manager.is_connected(client_id)

    def get_connection_count(self) -> int:
        """Get the total number of active connections."""
        return self._manager.get_connection_count()

    def get_connected_clients(self) -> list[str]:
        """Get a list of all connected client IDs."""
        return self._manager.get_client_ids()

    def get_channel_subscribers(self, channel: str) -> list[str]:
        """Get a list of client IDs subscribed to a channel."""
        return self._manager.get_channel_subscribers(channel)


# Singleton instance
_websocket_service: Optional[WebSocketService] = None


def get_websocket_service() -> WebSocketService:
    """
    Get the global WebSocketService singleton instance.

    This can be called from anywhere in the application to send
    real-time updates to connected clients.
    """
    global _websocket_service
    if _websocket_service is None:
        _websocket_service = WebSocketService()
    return _websocket_service
