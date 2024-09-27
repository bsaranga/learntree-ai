/*
  Warnings:

  - Added the required column `fields` to the `ConceptMapMetadata` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ConceptMapMetadata" ADD COLUMN     "fields" TEXT NOT NULL,
ALTER COLUMN "name" DROP DEFAULT;
