import { TopicFieldPair } from "../types/LLMResponses";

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

export async function* conceptMapPairParser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<TopicFieldPair> {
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
                let element = cache.split('\\n');
                const matchResult = regexPattern.exec(element[0]);
                if (matchResult != null)
                    yield {
                        topic: matchResult![1],
                        field: matchResult![2],
                    };
                cache = ''
            } else if (cache.endsWith(']')) {
                const matchResult = regexPattern.exec(cache);
                if (matchResult != null)
                    yield {
                        topic: matchResult![1],
                        field: matchResult![2],
                    }
            }
        }
	}
}