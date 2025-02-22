async function nodeExpansionStreamParser(
    reader: ReadableStreamDefaultReader<Uint8Array<ArrayBufferLike>>,
    reducer: (payload: string) => void
) {
    let received_data = '';
    let split_buffer: string[] = [];
    let prev_count = 1;

    while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
            break;
        }

        const valueArray = new TextDecoder().decode(value).split('\n');

        valueArray.forEach((value) => {
            if (value != "") {
                let decoded = JSON.parse(value);

                received_data += decoded['content']
                split_buffer = received_data.split('⊕');

                if (split_buffer.length > prev_count) {
                    reducer(split_buffer[split_buffer.length - 2]);
                }
                
                prev_count = split_buffer.length;
            }
        });
    }

    // final entry
    if (split_buffer) {
        reducer(split_buffer[split_buffer.length - 1]);
    }

    reader.cancel('Done reading the stream').then(cancelled => {
        // post cancellation work, if any
    });

    reader.releaseLock();
}

export default nodeExpansionStreamParser;