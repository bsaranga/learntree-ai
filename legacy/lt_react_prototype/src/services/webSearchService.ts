export interface WebSearchResultDTO {
	title: string;
	url: string;
}

export async function Search(query: string): Promise<WebSearchResultDTO[]> {
    const response = await fetch(`/api/websearch?query=${query}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    return await response.json() as WebSearchResultDTO[];
}