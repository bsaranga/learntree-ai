import logging
from typing import Any, List, Sequence

from psycopg import Cursor
from core.entities.conceptmapmetadata import ConceptMapMetadata
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider
from core.interfaces.repositories.IConceptMapMetadataRepository import IConceptMapMetadataRepository
import json

class ConceptMapMetadataRowFactory:
    def __init__(self, cursor: Cursor[Any]):
        self.fields = [c.name for c in cursor.description]
    
    def __call__(self, values: Sequence[Any]):
        data = dict(zip(self.fields, values))
        data['seedTopics'] = json.loads(data['seedTopics'])
        return ConceptMapMetadata(
            id=data['id'],
            seed_topics=data['seedTopics'],
            prompt=data['prompt'],
            created_at=data['createdAt'],
            updated_at=data['updatedAt'],
            name=data['name'],
            field=data['field'],
            description=data['description']
        )

class ConceptMapMetadataRepository(IConceptMapMetadataRepository):
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def save_conceptmapmetadata_for_user(self, user_id:str, conceptmapmetadata: ConceptMapMetadata) -> ConceptMapMetadata:
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        "INSERT INTO \"ConceptMapMetadata\" VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                        (
                            conceptmapmetadata.id, conceptmapmetadata.seed_topics, conceptmapmetadata.prompt, conceptmapmetadata.created_at,
                            conceptmapmetadata.updated_at, user_id, conceptmapmetadata.field, conceptmapmetadata.description
                        )
                    )
            except Exception as e:
                await conn.rollback()
                logging.error(f"An error occurred: {e}")

    async def get_conceptmapmetadata_by_user(self, user_id: str) -> List[ConceptMapMetadata]:
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=ConceptMapMetadataRowFactory) as cur:
                    cmapquery = await cur.execute("SELECT * FROM \"ConceptMapMetadata\" WHERE \"userId\" = %s", (user_id,))
                    return await cmapquery.fetchall()
            except Exception as e:
                await conn.rollback()
                logging.error(f"An error occurred: {e}")
