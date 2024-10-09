import { ConceptMap } from "../types/LLMResponses";
import { v4 as uuidv4 } from 'uuid';

export async function* stringParser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<string> {
	while (true) {
		const { value, done } = await reader.read();
		if (done) break;
        const regex = /data:\s+"([^"]+)"/g;
        let match;
        while ((match = regex.exec(value)) !== null) {
            yield match[1].replace(/\\n/g, '\n');
        }
	}
}

export async function* conceptMapPairParser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<ConceptMap> {
	let cache = "";
    const regexPattern = /\[topic: '([^']+)', field: '([^']+)'\]/;
    while (true) {
		const { value, done } = await reader.read();
		if (done) break;
        const regex = /data:\s+"([^"]+)"/g;
        let match;
        while ((match = regex.exec(value)) !== null) {
            cache += match[1];
            if (cache.includes('\\n')) {
                const element = cache.split('\\n');
                const matchResult = regexPattern.exec(element[0]);
                if (matchResult != null)
                    yield {
                        conceptMapId: uuidv4(),
                        topic: matchResult![1],
                        field: matchResult![2],
                        explored: false,
                    };
                cache = ''
            } else if (cache.endsWith(']')) {
                const matchResult = regexPattern.exec(cache);
                if (matchResult != null)
                    yield {
                        conceptMapId: uuidv4(),
                        topic: matchResult![1],
                        field: matchResult![2],
                        explored: false,
                    }
            }
        }
	}
}

export async function* jsonParser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<any> {
    while (true) {
		const { value, done } = await reader.read();
		if (done) break;
        const data = value.split('data: ');
        const json = data[data.length - 1]
        const regex = /{.*}/g;
        const match = regex.exec(json);
        if (match) {
            const jsonObject = JSON.parse(match[0]);
            console.log(jsonObject)
            yield jsonObject;
        }
	}
}