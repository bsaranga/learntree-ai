async function flatStreamParser(
    reader: ReadableStreamDefaultReader<Uint8Array<ArrayBufferLike>>,
    reducer: (payload: string) => void
) {
    while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
            break;
        }

        const decoded = new TextDecoder('utf-8').decode(value);

        decoded.split('\n').filter(line => line.trim() !== '').forEach(chunk => {
            reducer(chunk);
        });
    }

    reader.cancel('Done reading the stream').then(cancelled => {
        // post cancellation work, if any
    });

    reader.releaseLock();
}

export default flatStreamParser;