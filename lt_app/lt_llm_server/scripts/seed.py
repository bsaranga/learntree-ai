"""
This script is used to seed the database with some initial data.
"""
import asyncio
from core.entities.conceptmapmetadata import ConceptMapMetadata
from core.entities.user import User
from application.repositories.user_repository import UserRepository
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

async def main():
    '''
    The main function to seed the database with some initial data.
    '''
    pool_provider = AsyncConnectionPoolProvider()
    await pool_provider.open()
    await pool_provider.init_connection()
    print(hash(pool_provider))

    user_repo = UserRepository()

    # Add some users

    users = [
        User (
            user_id='cm1gs2lx10000g7tywcvjpuyn',
            name='Saranga B',
            email='bsaranga@gmail.com',
            image='https://lh3.googleusercontent.com/a/ACg8ocJA0T_GWmsGKiXDZcILjrT8ttTfugQRca3I9_7UA4YL1VAbvAst=s96-c',
            password_hash=None
        ),
        User (
            user_id='cm1isrlby0000gt4tgu5bc46k',
            name='Buwaneka Saranga',
            email='zsaranga@gmail.com',
            image='https://lh3.googleusercontent.com/a/ACg8ocJVwiccbOzBz9XVi8QG1j49Pp1TG_hL-mj9lZy6V5fBUOi2FfA=s96-c',
            password_hash=None
        )
    ]

    for user in users:
        await user_repo.add_user(user)

    # Add some concept map metadata

    concept_map_metadata = [
        ConceptMapMetadata(
            name='The relationship between the sun and the earth',
            field='Science',
            seed_topics=['Sun', 'Earth'],
            prompt='Draw the relationship between the sun and the earth',
            description='This concept map describes the relationship between the sun and the earth',
        )
    ]

    await pool_provider.close()

if __name__ == "__main__":
    asyncio.run(main())
