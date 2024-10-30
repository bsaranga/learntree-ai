"""
This script is used to seed the database with some initial data.
"""
import asyncio
from application.repositories.model_pricing_repository import ModelPricingRepository
from application.repositories.user_repository import UserRepository
from application.repositories.concept_map_metadata_repository import ConceptMapMetadataRepository
from core.entities.model_pricing import ModelPricing
from core.entities.user import User
from core.entities.conceptmapmetadata import ConceptMapMetadata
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
    cmap_repo = ConceptMapMetadataRepository()
    model_pricing_repo = ModelPricingRepository()

    # Add some users

    users = [
        User (
            user_id='GNMXIQqFFcVXsJCn',
            name='Saranga B',
            email='bsaranga@gmail.com',
            image='https://lh3.googleusercontent.com/a/ACg8ocJA0T_GWmsGKiXDZcILjrT8ttTfugQRca3I9_7UA4YL1VAbvAst=s96-c',
            password_hash=None
        ),
        User (
            user_id='P5aM9H7aOcwTW5nY',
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
            name='Natural optimization processes',
            field='Biology',
            seed_topics=['Natural selection', 'Genetic drift', 'Gene flow', 'Mutation'],
            prompt='I want to understand the natural optimization processes in nature',
            description='This concept map describes the natural optimization processes in nature, including natural selection, genetic drift, gene flow, and mutation',
        ),
        ConceptMapMetadata(
            name='The least action principle',
            field='Physics',
            seed_topics=['Action', 'Hamiltonian', 'Lagrangian', 'Principle of least action'],
            prompt='I want to understand the least action principle',
            description='This concept map describes the least action principle in physics, including action, Hamiltonian, Lagrangian, and the principle of least action',
        ),
    ]

    for metadata in concept_map_metadata:
        await cmap_repo.save_conceptmapmetadata_for_user(
            user_id='GNMXIQqFFcVXsJCn',
            conceptmapmetadata=metadata
        )

    model_pricing = [
        ModelPricing(
            model='gpt-4o',
            currency='USD',
            price_per_million_input_batch_tokens=2.5,
            price_per_million_input_tokens=5,
            price_per_million_output_batch_tokens=7.5,
            price_per_million_output_tokens=15,
        ),
        ModelPricing(
            model='gpt-4o-mini',
            currency='USD',
            price_per_million_input_batch_tokens=0.075,
            price_per_million_input_tokens=0.15,
            price_per_million_output_batch_tokens=0.3,
            price_per_million_output_tokens=0.6,
        ),
        ModelPricing(
            model='gpt-4o-2024-08-06',
            currency='USD',
            price_per_million_input_batch_tokens=1.25,
            price_per_million_input_tokens=2.5,
            price_per_million_output_batch_tokens=5,
            price_per_million_output_tokens=10,
        ),
        ModelPricing(
            model='gpt-4o-2024-05-13',
            currency='USD',
            price_per_million_input_batch_tokens=2.5,
            price_per_million_input_tokens=5,
            price_per_million_output_batch_tokens=7.5,
            price_per_million_output_tokens=15,
        ),
        ModelPricing(
            model='gpt-4o-mini-2024-07-18',
            currency='USD',
            price_per_million_input_batch_tokens=0.075,
            price_per_million_input_tokens=0.15,
            price_per_million_output_batch_tokens=0.3,
            price_per_million_output_tokens=0.6,
        ),
    ]

    for pricing in model_pricing:
        await model_pricing_repo.save_model_pricing(pricing)

    await pool_provider.close()

if __name__ == "__main__":
    asyncio.run(main())
