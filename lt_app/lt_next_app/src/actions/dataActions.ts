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

export { createConceptMapMetadata }