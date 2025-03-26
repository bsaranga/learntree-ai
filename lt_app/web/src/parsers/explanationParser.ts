type explanationType = 'explanation' | 'citation_map' | 'infobox';

async function explanationParser(
    reader: ReadableStreamDefaultReader<Uint8Array<ArrayBufferLike>>,
    reducer: (payload: string, type: explanationType) => void
){
    while (true) {
        if (reader) {
            const { done, value } = await reader.read();
        
            if (done) {
                return { done: true }
            }
    
            const decoded = new TextDecoder().decode(value);
            try {
                const parsed = JSON.parse(decoded);

                console.log(parsed);

                if (parsed.hasOwnProperty('infobox')) {
                    reducer(parsed, 'infobox');
                }
                
                if (parsed.hasOwnProperty('citation_map')) {
                    reducer(parsed, 'citation_map');
                }
    
                if (parsed.hasOwnProperty('explanation')) {
                    reducer(parsed, 'explanation');
                }
                
            } catch (error) {
                console.log('\x1b[31m%s\x1b[0m', 'PARSING ERROR');
            }
        }
    }
}

export { explanationParser, type explanationType }