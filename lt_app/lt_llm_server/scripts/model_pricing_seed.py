#pylint: disable=line-too-long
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

    model_pricing_repo = ModelPricingRepository()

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
        ModelPricing(
            model='gpt-4.1-2025-04-14',
            currency='USD',
            price_per_million_input_batch_tokens=1.25,
            price_per_million_input_tokens=1.0,
            price_per_million_output_batch_tokens=4.0,
            price_per_million_output_tokens=8.0,
        ),
        ModelPricing(
            model='gpt-4.1-mini-2025-04-14',
            currency='USD',
            price_per_million_input_batch_tokens=0.20,
            price_per_million_input_tokens=0.40,
            price_per_million_output_batch_tokens=0.80,
            price_per_million_output_tokens=1.60,
        ),
        ModelPricing(
            model='gpt-4.1-nano-2025-04-14',
            currency='USD',
            price_per_million_input_batch_tokens=0.05,
            price_per_million_input_tokens=0.10,
            price_per_million_output_batch_tokens=0.20,
            price_per_million_output_tokens=0.40,
        ),
    ]

    for pricing in model_pricing:
        await model_pricing_repo.save_model_pricing(pricing)

    await pool_provider.close()

if __name__ == "__main__":
    asyncio.run(main())
