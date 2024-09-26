-- CreateTable
CREATE TABLE "ConceptMapMetadata" (
    "id" TEXT NOT NULL,
    "seedTopics" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "ConceptMapMetadata_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ConceptMapMetadata" ADD CONSTRAINT "ConceptMapMetadata_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
