/*
  Warnings:

  - You are about to drop the column `price_per_input_batch_tokens` on the `ModelPricing` table. All the data in the column will be lost.
  - You are about to drop the column `price_per_input_tokens` on the `ModelPricing` table. All the data in the column will be lost.
  - You are about to drop the column `price_per_output_batch_tokens` on the `ModelPricing` table. All the data in the column will be lost.
  - You are about to drop the column `price_per_output_tokens` on the `ModelPricing` table. All the data in the column will be lost.
  - Added the required column `price_per_million_input_batch_tokens` to the `ModelPricing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price_per_million_input_tokens` to the `ModelPricing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price_per_million_output_batch_tokens` to the `ModelPricing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price_per_million_output_tokens` to the `ModelPricing` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ModelPricing" DROP COLUMN "price_per_input_batch_tokens",
DROP COLUMN "price_per_input_tokens",
DROP COLUMN "price_per_output_batch_tokens",
DROP COLUMN "price_per_output_tokens",
ADD COLUMN     "price_per_million_input_batch_tokens" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "price_per_million_input_tokens" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "price_per_million_output_batch_tokens" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "price_per_million_output_tokens" DOUBLE PRECISION NOT NULL;
