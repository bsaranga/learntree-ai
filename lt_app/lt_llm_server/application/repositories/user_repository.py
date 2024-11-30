"""
This module contains the implementation of the UserRepository class,
which is responsible for handling the data access logic for the User entity.
"""
import logging
from typing import Any, Optional, Sequence

from psycopg import Cursor, Error
from common.identity_utils import verify_password
from core.entities.user import User
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class UserRowFactory:
    """
    UserRowFactory is a class that is used to convert the result of a database query
    """
    def __init__(self, cursor: Cursor[Any]):
        if cursor.description is not None:
            self.fields = [c.name for c in cursor.description]

    def __call__(self, values: Sequence[Any]):
        data = dict(zip(self.fields, values))
        return User(
            user_id=data['user_id'],
            name=data['name'],
            password_hash=data['password_hash'],
            email=data['email'],
            image=data['image'],
            created_at=data['created_at'],
            updated_at=data['updated_at']
        )

class UserRepository():
    """
    UserRepository class is responsible for handling the data access logic for the User entity.
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def get_user_by_email(self, email: str) -> User:
        """Gets user by email"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=UserRowFactory) as cur:
                    user = await cur.execute(
                        "select * from \"user\" as u where u.\"email\" = %s", (email,)
                        )
                    return await user.fetchone()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving user via email") from e

    async def add_user(self, user: User) -> Optional[User]:
        """Adds a new user"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=UserRowFactory) as cur:
                    # Check if user with the specified email exists
                    await cur.execute(
                        "select * from \"user\" as u where u.\"email\" = %s", (user.email,)
                    )
                    existing_user = await cur.fetchone()

                    if existing_user:
                        logging.info("User with email %s already exists", user.email)
                        return None
                    else:
                        # Insert new user if not exists
                        await cur.execute(
                            """insert into \"user\" (\"user_id\",\
                                \"name\", \"email\", \"image\",\
                                \"password_hash\", \"created_at\", \"updated_at\")\
                                values (%s, %s, %s, %s, %s, %s, %s)\
                                returning *""",
                            (user.entity_id, user.name, user.email, user.image,
                            user.password_hash, user.created_at, user.updated_at)
                        )
                        new_user = await cur.fetchone()
                        await conn.commit()
                        return new_user
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while adding user") from e

    async def set_password(self, user_id: str, password_hash: str) -> Optional[User]:
        """Sets password for a user"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=UserRowFactory) as cur:
                    await cur.execute(
                        """update \"user\" set \"password_hash\" = %s\
                            where \"user_id\" = %s returning *""",
                        (password_hash, user_id)
                    )
                    updated_user = await cur.fetchone()
                    await conn.commit()
                    return updated_user
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while setting password") from e

    async def verify_credentials(self, email: str, password_plain: str) -> bool:
        """Verifies user password"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        "select password_hash from \"user\" as u where u.\"email\" = %s",
                        (email)
                    )
                    pw_hash = await cur.fetchone()
                    return verify_password(pw_hash, password_plain)
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while verifying password") from e
