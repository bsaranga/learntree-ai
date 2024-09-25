"use server"

import { IConceptMap } from "@/interfaces/conceptmap";
import { cookies } from "next/headers";

const BASE_URL = process.env.LEARNTREE_GEN_AI_BACKEND_URL;
const sessionCookie = cookies().get(process.env.SESSION_COOKIE_NAME!);

async function testBackend() {
    
    const response = await fetch(`${BASE_URL}/test`, {
        headers: {
            'Cookie': `${process.env.SESSION_COOKIE_NAME}=${sessionCookie?.value}`
        }
    });
    
    return await response.json();
}

async function prevalidate(payload: IConceptMap) {
    const response = await fetch(`${BASE_URL}/prevalidation`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
            'Content-Type': 'application/json',
            'Cookie': `${process.env.SESSION_COOKIE_NAME}=${sessionCookie?.value}`,
            'GenAIModel': 'gpt-4o-mini'
        },
    });
    
    return await response.json();
}

export { testBackend, prevalidate };