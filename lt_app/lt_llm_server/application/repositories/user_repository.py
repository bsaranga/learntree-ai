"""
This module contains the implementation of the UserRepository class,
which is responsible for handling the data access logic for the User entity.
"""
import logging
from typing import Any, Sequence

from psycopg import Cursor
from core.entities.user import User
from core.interfaces.repositories.user_repository_abstraction import IUserRepository
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class UserRowFactory:
    """
    UserRowFactory is a class that is used to convert the result of a database query
    """
    def __init__(self, cursor: Cursor[Any]):
        self.fields = [c.name for c in cursor.description]

    def __call__(self, values: Sequence[Any]):
        data = dict(zip(self.fields, values))
        return User(
            user_id=data['id'],
            name=data['name'],
            password_hash=None,
            email=data['email'],
            image=data['image'],
            created_at=data['createdAt'],
            updated_at=data['updatedAt']
        )

class UserRepository(IUserRepository):
    """
    UserRepository class is responsible for handling the data access logic for the User entity.
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def get_user_by_email(self, email: str) -> User:
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=UserRowFactory) as cur:
                    user = await cur.execute(
                        "select * from \"User\" as u where u.\"email\" = %s", (email,)
                        )
                    return await user.fetchone()
            except Exception as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)

    async def add_user(self, user: User):
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """insert into \"user\" (\"user_id\",\
                              \"name\", \"email\", \"image\",\
                              \"password_hash\", \"created_at\", \"updated_at\")\
                            values (%s, %s, %s, %s, %s, %s, %s)""",
                        (user.entity_id, user.name, user.email, user.image,
                        user.password_hash, user.created_at, user.updated_at)
                    )
                    await conn.commit()
            except Exception as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
