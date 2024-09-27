"use server"

import { prisma } from "@/data/db";
import { IConceptMap, IConceptMapFull } from "@/interfaces/conceptmap";
import { getSession } from "./sessionActions";
import { neoFetch } from "@/lib/extensions";

async function createConceptMapMetadata(metadata: IConceptMap) {
    const { id } = await getSession();
    if (!id) {
        throw new Error("User not authenticated");
    } else {
        
        const { concept_map_name, concept_map_field }: 
        { concept_map_name: string, concept_map_field: string } = await (await neoFetch('/nameit', {
            method: 'POST',
            body: JSON.stringify({
                seedTopics: metadata.seedTopics,
                prompt: metadata.prompt
            }),
            headers: {
                'GenAIModel': 'gpt-4o-mini'
            },
        })).json();

        const conceptMapMetadata = await prisma.conceptMapMetadata.create({
            data: {
                userId: id,
                name: concept_map_name,
                field: concept_map_field,
                prompt: metadata.prompt ?? "",
                seedTopics: JSON.stringify(metadata.seedTopics),
            }
        });

        return conceptMapMetadata.id;
    }
}

async function getConceptMapMetadata(id: string): Promise<IConceptMapFull> {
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
            name: metadata.name,
            field: metadata.field,
            seedTopics: JSON.parse(metadata.seedTopics),
            prompt: metadata.prompt,
            documents: [],
            webPages: []
        }
    }
}

export { createConceptMapMetadata, getConceptMapMetadata }