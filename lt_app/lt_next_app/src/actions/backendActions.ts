"use server"

import { neoFetch } from "@/lib/extensions";
import { IConceptMap } from "@/interfaces/conceptmap";

const BASE_URL = process.env.LEARNTREE_GEN_AI_BACKEND_URL;

async function testBackend() {
    const response = await neoFetch(`${BASE_URL}/test`);
    return await response.json();
}

async function prevalidate(payload: IConceptMap) {
    const response = await neoFetch(`${BASE_URL}/prevalidation`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
            'GenAIModel': 'gpt-4o-mini'
        },
    });
    
    return await response.json();
}

export { testBackend, prevalidate };