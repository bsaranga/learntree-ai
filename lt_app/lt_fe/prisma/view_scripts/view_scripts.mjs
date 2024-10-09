import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    
    // Create 'get_user_costs' view to get total costs for each user
    await prisma.$queryRaw
        `
        CREATE VIEW get_user_costs AS
        SELECT 
            al."userId",
            SUM(al."inputTokens" * mp."price_per_million_input_tokens" / 1000000) AS total_input_cost,
            SUM(al."outputTokens" * mp."price_per_million_output_tokens" / 1000000) AS total_output_cost,
            SUM(al."inputTokens" * mp."price_per_million_input_tokens" / 1000000 + al."outputTokens" * mp."price_per_million_output_tokens" / 1000000) AS total_cost
        FROM 
            public."AuditLog" al
        JOIN 
            public."ModelPricing" mp ON al."model" = mp."model"
        GROUP BY 
            al."userId";
        `;

    await prisma.$disconnect();
}

main().then(() => {
    console.log("Created view scripts successfully");
}).catch((e) => {
    console.error(e);
    process.exit(1);
});