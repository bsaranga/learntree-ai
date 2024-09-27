"use server"

import { prisma } from "@/data/db";
import { IConceptMap } from "@/interfaces/conceptmap";
import { getSession } from "./sessionActions";

async function createConceptMapMetadata(metadata: IConceptMap) {
    const { id } = await getSession();
    if (!id) {
        throw new Error("User not authenticated");
    } else {
        const conceptMapMetadata = await prisma.conceptMapMetadata.create({
            data: {
                userId: id,
                prompt: metadata.prompt ?? "",
                seedTopics: JSON.stringify(metadata.seedTopics),
            }
        });

        return conceptMapMetadata.id;
    }
}

async function getConceptMapMetadata(id: string): Promise<IConceptMap> {
    const { id: userId } = await getSession();
    const metadata = await prisma.conceptMapMetadata.findUnique({
        where: {
            id: id,
            userId: userId
        }
    });
    if (!metadata) {
        throw new Error("Concept map not found");
    } else {
        return {
            seedTopics: JSON.parse(metadata.seedTopics),
            prompt: metadata.prompt,
            documents: [],
            webPages: []
        }
    }
}

export { createConceptMapMetadata, getConceptMapMetadata }