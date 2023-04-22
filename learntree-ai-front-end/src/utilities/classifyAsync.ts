import configuration from "../assets/config.json";

export default async function classifyAsync (topic: string, domain: string) {
	
	const eqn_domains = ["mathematics", "physics", "chemistry", "theoretical computer science"];

	const url = (classifiedDomain: string) => `${configuration.server_base_url}/api/query/classify?topic=${topic}&domain=${domain}&classifiedDomain=${classifiedDomain}`;

	let inclEqn = false;
	for (let i = 0; i < eqn_domains.length; i++) {
		const result = await fetch(url(eqn_domains[i]));
		inclEqn = await result.json() as boolean;
		if (inclEqn) {
			break;
		}
	}

	return inclEqn;
}