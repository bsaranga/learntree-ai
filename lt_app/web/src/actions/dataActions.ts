"use server"

import { CmapMetadata } from "@/dtos/response/cmapmetadata";
import { neoFetch } from "@/helpers/extensions";
import { IConceptMapResponse } from "@/interfaces/conceptmap";

async function getConceptMapMetadata(id: string): Promise<CmapMetadata> {
    
    const cmapMetadata = await (await neoFetch(`/cmapmetadata/${id}`)).json();

    return {
        id: cmapMetadata.id,
        name: cmapMetadata.name,
        field: cmapMetadata.field,
        prompt: cmapMetadata.prompt,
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

export {
    getConceptMapMetadata,
    getAllConceptMapMetadata,
    getPaginationLookup
}