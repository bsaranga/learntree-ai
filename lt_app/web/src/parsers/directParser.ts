async function directStreamParser(
    reader: ReadableStreamDefaultReader<Uint8Array<ArrayBufferLike>>,
    reducer: (payload: string) => void
) {
    
    while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
            break;
        }

        const valueArray = new TextDecoder().decode(value).split('\n');

        valueArray.forEach((value) => {
            if (value != "") {
                reducer(value);
            }
        });
    }

    reader.cancel('Done reading the stream').then(cancelled => {
        // post cancellation work, if any
    });

    reader.releaseLock();
}

export default directStreamParser;