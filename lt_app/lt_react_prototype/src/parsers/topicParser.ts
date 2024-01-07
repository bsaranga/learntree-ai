export async function* stringArrayParser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<string> {
	while (true) {
		const { value, done } = await reader.read();
		if ((window as any).__vars__.DEBUG_PARSER)
			console.log(value)
		if (done) break;
		const rawData = value.split("\n")[1];
		if (rawData != "" && rawData != "\n") {
			const jsonStr = rawData.split("data: ")[1];
			if (jsonStr != undefined) {
				const parsedJson = JSON.parse(jsonStr)[0];
				if (parsedJson != null)
					yield parsedJson;
			}
		}
	}
}