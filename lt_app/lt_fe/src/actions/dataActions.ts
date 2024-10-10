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
        
        const { concept_map_name, concept_map_field, concept_map_description }: 
        { 
            concept_map_name: string, 
            concept_map_field: string,
            concept_map_description: string
        } 
        = await (await neoFetch('/classify', {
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
                description: concept_map_description,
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
            id: metadata.id,
            name: metadata.name,
            field: metadata.field,
            seedTopics: JSON.parse(metadata.seedTopics),
            prompt: metadata.prompt,
            documents: [],
            webPages: []
        }
    }
}

async function getAllConceptMapMetadata(): Promise<IConceptMapFull[]> {
    const { id: userId } = await getSession();
    const allConceptMapMetadata = await prisma.conceptMapMetadata.findMany({
        where: {
            userId: userId
        }
    });

    if (allConceptMapMetadata.length === 0) {
        throw new Error("No concept maps found");
    }

    return allConceptMapMetadata.map(metadata => {
        return {
            id: metadata.id,
            name: metadata.name,
            field: metadata.field,
            seedTopics: JSON.parse(metadata.seedTopics),
            description: metadata.description!,
            documents: [],
            webPages: []
        }
    });
}

export { createConceptMapMetadata, getConceptMapMetadata, getAllConceptMapMetadata }