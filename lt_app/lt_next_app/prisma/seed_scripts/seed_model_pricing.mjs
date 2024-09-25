import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    
    const modelPricing = await prisma.modelPricing.createManyAndReturn({
        data: [
            {
                model: 'gpt-4o-mini',
                currency: 'usd',
                price_per_million_input_tokens: 0.150,
                price_per_million_output_tokens: 0.600,
                price_per_million_input_batch_tokens: 0.075,
                price_per_million_output_batch_tokens: 0.300,
            },
            {
                model: 'gpt-4o-mini-2024-07-18',
                currency: 'usd',
                price_per_million_input_tokens: 0.150,
                price_per_million_output_tokens: 0.600,
                price_per_million_input_batch_tokens: 0.075,
                price_per_million_output_batch_tokens: 0.300,
            },
            {
                model: 'gpt-4o',
                currency: 'usd',
                price_per_million_input_tokens: 5.00,
                price_per_million_output_tokens: 15.00,
                price_per_million_input_batch_tokens: 2.50,
                price_per_million_output_batch_tokens: 7.50,
            },
            {
                model: 'gpt-4o-2024-08-06',
                currency: 'usd',
                price_per_million_input_tokens: 2.50,
                price_per_million_output_tokens: 10.00,
                price_per_million_input_batch_tokens: 1.25,
                price_per_million_output_batch_tokens: 5.00,
            },
            {
                model: 'gpt-4o-2024-05-13',
                currency: 'usd',
                price_per_million_input_tokens: 5.00,
                price_per_million_output_tokens: 15.00,
                price_per_million_input_batch_tokens: 2.50,
                price_per_million_output_batch_tokens: 7.50,
            }
        ]
    });

    // Display results
    modelPricing.forEach(p => {
        console.log(p);
    })

    await prisma.$disconnect();
}

main().then(() => {
    console.log("Seed model pricing script completed");
}).catch((e) => {
    console.error(e);
    process.exit(1);
});