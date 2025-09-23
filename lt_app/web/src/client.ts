import createClient from "openapi-fetch"
import type { paths } from "./schema"

export function createFetchClient(baseUrl: string) {
    return createClient<paths>({ baseUrl: baseUrl });
}