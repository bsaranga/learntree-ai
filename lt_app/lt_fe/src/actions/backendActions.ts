"use server"

import { neoFetch } from "@/lib/extensions";
import { IConceptMap } from "@/interfaces/conceptmap";

async function testBackend() {
    const response = await neoFetch(`/test`);
    return await response.json();
}

async function prevalidate(payload: IConceptMap) {
    const response = await neoFetch(`/prevalidation`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
            'GenAIModel': 'gpt-4o-2024-08-06'
        },
    });
    
    return await response.json();
}

export { testBackend, prevalidate };