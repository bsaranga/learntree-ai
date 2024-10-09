/*
  Warnings:

  - You are about to drop the column `fields` on the `ConceptMapMetadata` table. All the data in the column will be lost.
  - Added the required column `field` to the `ConceptMapMetadata` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ConceptMapMetadata" DROP COLUMN "fields",
ADD COLUMN     "field" TEXT NOT NULL;
