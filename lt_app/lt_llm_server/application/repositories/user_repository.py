"""
This module contains the implementation of the UserRepository class,
which is responsible for handling the data access logic for the User entity.
"""
import logging
from typing import Any, Optional, Sequence
from psycopg import Cursor, Error
from application.dtos.application_user import ApplicationUserDTO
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
        return ApplicationUserDTO(
            id=data['user_id'],
            sub=data['sub'],
            name=data['name'],
            email=data['email'],
            email_verified=data['email_verified'],
            picture=data['picture']
        )

class UserRepository():
    """
    UserRepository class is responsible for handling the data access logic for the User entity.
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def get_user_by_email(self, email: str) -> ApplicationUserDTO:
        """Gets user by email"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=UserRowFactory) as cur:
                    user = await cur.execute(
                        "select * from \"application_users\" as u where u.\"email\" = %s", (email,)
                        )
                    return await user.fetchone()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving user via email") from e

    async def register_user(self, user: ApplicationUserDTO) -> Optional[ApplicationUserDTO]:
        """Adds a new user"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=UserRowFactory) as cur:
                    # Check if user with the specified email exists
                    await cur.execute(
                        "select * from \"application_users\" as u where u.\"email\" = %s", (user.email,)
                    )
                    existing_user = await cur.fetchone()

                    if existing_user:
                        logging.info("User with email %s already exists", user.email)
                        return None
                    else:
                        # Insert new user if not exists
                        await cur.execute(
                            """insert into "application_users"
                                ("user_id", "sub", "name", "email", "email_verified", "picture", "created_at")
                                values (%s, %s, %s, %s, %s, %s, to_timestamp(%s)) returning *""",
                            (user.id, user.sub, user.name, user.email, user.email_verified, user.picture, user.created_at)
                        )
                        new_user = await cur.fetchone()
                        await conn.commit()
                        return new_user
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while adding user") from e
