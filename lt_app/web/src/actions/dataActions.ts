"use server"

import { CmapMetadata } from "@/dtos/response/cmapmetadata";
import { neoFetch } from "@/helpers/extensions";

async function getConceptMapMetadata(id: string): Promise<CmapMetadata> {
    
    const cmapMetadata = await (await neoFetch(`/cmapmetadata/${id}`)).json();

    return {
        id: cmapMetadata.id,
        name: cmapMetadata.name,
        field: cmapMetadata.field,
        prompt: cmapMetadata.prompt,
    }
}

async function getAllConceptMapMetadata(): Promise<CmapMetadata[]> {
    
    const allConceptMaps = await (await neoFetch(`/cmapmetadata`)).json();

    const cmapMetadata: CmapMetadata[] = allConceptMaps.map((cmap: any) => ({
        id: cmap.id,
        name: cmap.name,
        field: cmap.field,
        prompt: cmap.prompt,
        description: cmap.description,
        created_at: cmap.created_at
    })); 

    return cmapMetadata;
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