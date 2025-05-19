from infrastructure.websockets.ConnectionManager import connection_manager_instance
async def concept_map_initializer(client_id: str, prompt: str) -> None:
    """
    Initializes the concept map by extracting metadata from the prompt.
    """
    await connection_manager_instance.send_to(client_id=client_id, message="Initializing concept map...")