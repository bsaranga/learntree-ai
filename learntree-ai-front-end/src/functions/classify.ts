import configuration from "../assets/config.json";

export default function classify (topic: string, domain: string, stateFn: React.Dispatch<React.SetStateAction<boolean>>) {
	
	const eqn_domains = ["mathematics", "physics", "chemistry", "theoretical computer science"];

	const url = (classifiedDomain: string) => `${configuration.server_base_url}/api/query/classify?topic=${topic}&domain=${domain}&classifiedDomain=${classifiedDomain}`;

	fetch(url(eqn_domains[0])).then(async res => {
		const result = await res.json() as boolean;
		if (!result) {
			fetch(url(eqn_domains[1])).then(async res => {
				const result = await res.json() as boolean;
				if (!result) {
					fetch(url(eqn_domains[2])).then(async res => {
						const result = await res.json() as boolean;
						if (!result) {
							fetch(url(eqn_domains[3])).then(async res => {
								const result = await res.json() as boolean;
								stateFn(result);
							});
						} else {
							stateFn(result);
						}
					});
				} else {
					stateFn(result);
				}
			});
		} else {
			stateFn(result);
		}
	});
}