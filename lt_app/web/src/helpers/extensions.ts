"use server"
import { cookies, type UnsafeUnwrappedCookies } from "next/headers";


/**
 * Fetches a resource from the specified URL, ensuring the URL is a relative path and appending
 * necessary headers including a session cookie.
 * 
 * @param url - The relative URL path to fetch. Must start with a forward slash and must not contain the host and protocol part.
 * @param options - Optional configuration for the fetch request.
 * @returns A promise that resolves to the response of the fetch request.
 * @throws Will throw an error if the URL contains the host and protocol part or does not start with a forward slash.
 */
async function neoFetch(url: string, options?: RequestInit, setApiKey?: boolean): Promise<Response> {
    try {
        
        const sessionCookie = (await cookies()).get(process.env.SESSION_COOKIE_NAME!);

        const urlPattern = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\/[^\s/$.?#].[^\s]*$/i;
        if (urlPattern.test(url)) {
            throw new Error("URL must not contain the host and protocol part");
        }

        const pathPattern = /^\/.*/;
        if (!pathPattern.test(url)) {
            throw new Error("URL must start with a forward slash");
        }

        const fullyQualifiedUrl = `${process.env.LEARNTREE_GEN_AI_BACKEND_URL}${url}`;

        if (setApiKey) {
            options = {
                ...options,
                headers: {
                    ...options?.headers,
                    'X-API-KEY': process.env.LLM_BACKEND_API_KEY!
                }
            }
        }

        if (options) {
            options.headers = {
                ...options.headers,
                'Content-Type': 'application/json',
                'Cookie': `${process.env.SESSION_COOKIE_NAME}=${sessionCookie?.value}`
            }

            return fetch(fullyQualifiedUrl, options);
        }

        return fetch(fullyQualifiedUrl, {
            headers: {
                'Content-Type': 'application/json',
                'Cookie': `${process.env.SESSION_COOKIE_NAME}=${sessionCookie?.value}`
            }
        });

    } catch (error) {
        console.error(error);
        return Promise.reject(error);
    }
}

export { neoFetch };