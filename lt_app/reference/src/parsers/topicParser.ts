import type Topic from "../models/Topic";

export default async function* topicParser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<Topic> {
	while (true) {
		const { value, done } = await reader.read();
		if (done) break;
		const rawData = value.split("\n")[1];
		if (rawData != "" && rawData != "\n") {
			const jsonStr = rawData.split("data: ")[1];
			if (jsonStr != undefined) {
				const jsonData = JSON.parse(jsonStr);
				if (Object.keys(jsonData).includes("topics")) {
					yield jsonData;
				}
			}
		}
	}
}

export async function* stringArrayParser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<string> {
	while (true) {
		const { value, done } = await reader.read();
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