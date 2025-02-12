"use server"

import GenAIModel from "@/enums/genAIModels";
import { neoFetch } from "@/helpers/extensions";
import { IConceptMap, IConceptMapResponse, IPrompt } from "@/interfaces/conceptmap";

// Deprecated
async function createConceptMapMetadata(metadata: IConceptMap): Promise<string> {

    const cmapResponse: { id: string } = await (await neoFetch('/cmapmetadata', {
            method: 'POST',
            body: JSON.stringify({
                seedTopics: metadata.seedTopics,
                prompt: metadata.prompt,
            }),
            headers: {
                'GenAIModel': GenAIModel.GPT4o,
            },
        })
    ).json();

    return cmapResponse.id;
}

// not usable
async function createConceptMap(promptBundle: IPrompt): Promise<ReadableStreamDefaultReader<Uint8Array<ArrayBufferLike>>> {
    const response = await neoFetch('/cmap/init', {
        method: 'POST',
        body: JSON.stringify(promptBundle),
        headers: {
            'GenAIModel': GenAIModel.GPT4o,
        },
    });

    return response.body!.getReader();
}

async function getConceptMapMetadata(id: string): Promise<IConceptMapResponse> {
    
    const cmapMetadata = await (await neoFetch(`/cmapmetadata/${id}`)).json();

    return {
        id: cmapMetadata.id,
        name: cmapMetadata.name,
        field: cmapMetadata.field,
        seedTopics: cmapMetadata.seedTopics,
        description: cmapMetadata.description,
        documents: [],
        webPages: [],
        created_at: cmapMetadata.created_at
    }
}

async function getAllConceptMapMetadata(): Promise<IConceptMapResponse[]> {
    
    const allConceptMaps = await (await neoFetch(`/cmapmetadata`)).json();

    return allConceptMaps.map((cmap: any) => ({
        id: cmap.id,
        name: cmap.name,
        field: cmap.field,
        seedTopics: cmap.seedTopics,
        description: cmap.description,
        documents: [],
        webPages: [],
        created_at: cmap.created_at
    }));
}

async function getPaginationLookup(): Promise<any> {
    const response = await neoFetch('/cmapmetadata/pagination/lookup');
    return await response.json();
}

async function prevalidate(payload: IConceptMap) {
    const response = await neoFetch(`/prevalidation`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
            'GenAIModel': GenAIModel.GPT4o2024_08_06,
        },
    });
    
    return await response.json();
}

async function prevalidateIntent(intent: string) {
    const response = await neoFetch(`/prevalidation/intent`, {
        method: 'POST',
        body: JSON.stringify({ intent }),
        headers: {
            'GenAIModel': GenAIModel.GPT4oMini,
        },
    });
    
    return await response.json();
}

async function generateSeedConcepts(intent: string) {
    const response = await neoFetch(`/cmapmetadata/generate/seedconcepts`, {
        method: 'POST',
        body: JSON.stringify({ intent }),
        headers: {
            'GenAIModel': GenAIModel.GPT4oMini,
        },
    })

    return await response.json();
}

export {
    createConceptMap, 
    createConceptMapMetadata,
    getConceptMapMetadata,
    getAllConceptMapMetadata,
    prevalidate,
    prevalidateIntent,
    generateSeedConcepts,
    getPaginationLookup
}