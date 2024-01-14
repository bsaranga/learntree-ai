export async function* stringParser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<string> {
	while (true) {
		const { value, done } = await reader.read();
		if (done) break;
        const regex = /data:\s+"([^"]+)"/g;
        let match;
        while ((match = regex.exec(value)) !== null) {
            yield match[1];   
        }
	}
}