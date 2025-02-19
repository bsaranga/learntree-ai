type cmapInitPayloads = 'root_concept' | 'related_concepts' | 'metadata';

async function cmapInitializationStreamParser(
    reader: ReadableStreamDefaultReader<Uint8Array<ArrayBufferLike>>,
    reducer: (payload: string, type: cmapInitPayloads) => void
) {
    let received_data = '';
    let split_buffer: string[] = [];
    let prev_count = 1;
    let metadata_set = false;
    let root_set = false;

    while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
            break;
        }

        const valueArray = new TextDecoder().decode(value).split('\n');

        valueArray.forEach((value) => {
            if (value != "") {
                let decoded = JSON.parse(value);
        
                if (!metadata_set) {
                    reducer(decoded['metadata'], 'metadata');
                    metadata_set = true;
                }

                received_data += decoded['content']
                split_buffer = received_data.split('⊕');

                if (split_buffer.length > prev_count) {
                    if (!root_set) {
                        reducer(split_buffer[split_buffer.length - 2], 'root_concept');
                        root_set = true;
                    } else {
                        reducer(split_buffer[split_buffer.length - 2], 'related_concepts');
                    }
                }
                
                prev_count = split_buffer.length;
            }
        });
    }

    // final entry
    if (split_buffer) {
        reducer(split_buffer[split_buffer.length - 1], 'related_concepts');
    }

    reader.cancel('Done reading the stream').then(cancelled => {
        // post cancellation work, if any
    });

    reader.releaseLock();
}

export default cmapInitializationStreamParser;
export type { cmapInitPayloads };