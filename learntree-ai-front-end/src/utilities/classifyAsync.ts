import configuration from "../assets/config.json";

export interface IClassification {
	showEquations: boolean;
	showCode: boolean;
}

export async function classifyAsync(query: string) : Promise<string[]> {
	const url = `${configuration.server_base_url}/api/query/classifier?query=${query}`;
	const response = await fetch(url);
	return await response.json() as string[];
}