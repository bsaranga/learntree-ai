"""
This script is used to seed the database with some initial data.
"""
from core.entities.user import User
from application.repositories.user_repository import UserRepository
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

pool_provider = AsyncConnectionPoolProvider()
print(hash(pool_provider))

user_repo = UserRepository()

new_user = User(
    user_id='cm1gs2lx10000g7tywcvjpuyn',
    name='Saranga B',
    email='bsaranga@gmail.com',
    image='https://lh3.googleusercontent.com/a/ACg8ocJA0T_GWmsGKiXDZcILjrT8ttTfugQRca3I9_7UA4YL1VAbvAst=s96-c',
    password_hash=None,
)

user_repo.add_user(new_user)
