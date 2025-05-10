async function directStreamParser(
    reader: ReadableStreamDefaultReader<Uint8Array>,
    reducer: (payload: string) => void
) {
    const decoder = new TextDecoder();
    
    try {
        while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            const decodedValue = decoder.decode(value, { stream: true });

            if (decodedValue) {
                reducer(decodedValue);
            }
        }
    } catch (err) {
        console.error("Error while parsing stream:", err);
    } finally {
        reader.releaseLock();  // Only if you're planning to reuse the stream
    }
}

export default directStreamParser;