import configuration from "../assets/config.json";

export interface IClassification {
	showEquations: boolean;
	showCode: boolean;
}

export async function classifyAsync (topic: string, domain: string): Promise<IClassification> {
	
	const stem_domains = ["mathematics", "physics", "chemistry"];
	const mixed_domains = ["theoretical computer science", "economics", "mathematical finance"];
	const code_domains = ["software engineering", "computing", "coding"];
	const allDomains = ([] as string[]).concat(stem_domains).concat(mixed_domains).concat(code_domains);

	const url = (classifiedDomain: string) => `${configuration.server_base_url}/api/query/classify?topic=${topic}&domain=${domain}&classifiedDomain=${classifiedDomain}`;

	let included = false;

	const classification: IClassification = {
		showEquations: false,
		showCode: false,
	};

	for (let i = 0; i < allDomains.length; i++) {
		const result = await fetch(url(allDomains[i]));
		included = await result.json() as boolean;
		if (included) {
			// Theoretical computer science case
			if (mixed_domains.includes(allDomains[i])) {
				classification.showEquations = true;
				classification.showCode = true;
				break;
			}

			// Pure code domains
			if (code_domains.includes(allDomains[i])) {
				classification.showCode = true;
				classification.showEquations = false;
				break;
			}
		}
	}

	return classification;
}

export async function classify(query: string) : Promise<string[]> {
	const url = `${configuration.server_base_url}/api/query/classifier?query=${query}`;
	const response = await fetch(url);
	return await response.json() as string[];
}