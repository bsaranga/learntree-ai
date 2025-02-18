#pylint: disable=line-too-long
"""
This module contains the implementation of the concept map metadata repository.
"""
from json import loads, dumps
import logging
from typing import Any, List, Optional, Sequence
from psycopg import Cursor, Error
from core.entities.conceptmapmetadata import ConceptMapMetadata
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class ConceptMapMetadataRowFactory:
    """
    ConceptMapMetadataRowFactory is a class that is used to convert the result of a database query
    """
    def __init__(self, cursor: Cursor[Any]):
        if cursor.description is not None:
            self.fields = [c.name for c in cursor.description]

    def __call__(self, values: Sequence[Any]):
        data = dict(zip(self.fields, values))
        data['seed_topics'] = loads(data['seed_topics'])
        return ConceptMapMetadata(
            name=data['name'],
            field=data['field'],
            seed_topics=data['seed_topics'],
            prompt=data['prompt'],
            description=data['description'],
            cmap_id=data['concept_map_id'],
            created_at=data['created_at'],
            updated_at=data['updated_at'],
            initialized=data['initialized']
        )

class ConceptMapMetadataRepository():
    """
    ConceptMapMetadataRepository class is responsible for handling the 
    data access logic for the ConceptMapMetadata entity.
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def save_conceptmapmetadata_for_user(
            self, user_id:str, conceptmapmetadata: ConceptMapMetadata):
        """Saves concept map metadata for user"""

        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """\
                        insert into \"concept_map_metadata\" \
                        (\"concept_map_id\", \"name\", \"field\", \"description\", \"fk_user_id\", \
                        \"seed_topics\", \"prompt\", \"created_at\", \"updated_at\") \
                        values (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                        (
                            conceptmapmetadata.entity_id, conceptmapmetadata.name,
                            conceptmapmetadata.field, conceptmapmetadata.description, user_id,
                            dumps(conceptmapmetadata.seed_topics), conceptmapmetadata.prompt,
                            conceptmapmetadata.created_at, conceptmapmetadata.updated_at
                        )
                    )
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while saving concept map metadata") from e

    async def get_number_of_concept_maps(self, user_id: str) -> int:
        """Gets the number of concept maps for a user"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    cmapquery = await cur.execute("select count(*) from \"concept_map_metadata\" WHERE \"fk_user_id\" = %s", (user_id,))
                    return (await cmapquery.fetchone())[0]
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving concept map metadata") from e

    async def get_conceptmapmetadata_by_user(self, user_id: str) -> List[ConceptMapMetadata]:
        """Gets concept map metadata by user"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=ConceptMapMetadataRowFactory) as cur:
                    cmapquery = await cur.execute("select * from \"concept_map_metadata\" WHERE \"fk_user_id\" = %s", (user_id,))
                    return await cmapquery.fetchall()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving concept map metadata") from e

    async def get_conceptmapmetadata_by_id(self, cmap_id: str) -> Optional[ConceptMapMetadata]:
        """Gets concept map metadata by ID"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=ConceptMapMetadataRowFactory) as cur:
                    cmapquery = await cur.execute("select * from \"concept_map_metadata\" WHERE \"concept_map_id\" = %s", (cmap_id,))
                    return await cmapquery.fetchone()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving concept map metadata") from e

    async def set_concept_map_initialized(self, cmap_id: str):
        """Sets the concept map as initialized"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute("update \"concept_map_metadata\" set \"initialized\" = true WHERE \"concept_map_id\" = %s", (cmap_id,))
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while setting concept map metadata as initialized") from e

    async def is_concept_map_initialized(self, cmap_id: str) -> bool:
        """Returns whether the concept map is initialized"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    cmapquery = await cur.execute("select \"initialized\" from \"concept_map_metadata\" WHERE \"concept_map_id\" = %s", (cmap_id,))
                    return (await cmapquery.fetchone())[0]
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving concept map metadata") from e

    async def remove_conceptmapmetadata_by_id(self, cmap_id: str):
        """Removes concept map metadata by ID"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute("delete from \"concept_map_metadata\" WHERE \"concept_map_id\" = %s", (cmap_id,))
                    #TODO: handle removing related data
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while removing concept map metadata") from e
