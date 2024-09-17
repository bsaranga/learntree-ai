/*
  Warnings:

  - Added the required column `inputTokens` to the `AuditLog` table without a default value. This is not possible if the table is not empty.
  - Added the required column `llmRunId` to the `AuditLog` table without a default value. This is not possible if the table is not empty.
  - Added the required column `model` to the `AuditLog` table without a default value. This is not possible if the table is not empty.
  - Added the required column `outputTokens` to the `AuditLog` table without a default value. This is not possible if the table is not empty.
  - Added the required column `systemFingerprint` to the `AuditLog` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "inputTokens" INTEGER NOT NULL,
ADD COLUMN     "llmRunId" TEXT NOT NULL,
ADD COLUMN     "model" TEXT NOT NULL,
ADD COLUMN     "outputTokens" INTEGER NOT NULL,
ADD COLUMN     "systemFingerprint" TEXT NOT NULL;
