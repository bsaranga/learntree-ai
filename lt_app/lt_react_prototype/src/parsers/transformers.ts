export interface ITransformedChunk {
    type: 'plaintext' | 'newline',
    value: string
}

export async function* transformer(stream: AsyncGenerator<string>): AsyncGenerator<ITransformedChunk> {
    const rawChunks = []; //DEBUG ONLY
    
    for await (const value of stream) {
        rawChunks.push(value); //DEBUG ONLY

        let buffer = ''
        const outputBuffer: ITransformedChunk[] = []

        for (const char of value) {
            if (char !== '\n') {
                buffer += char
            } else if (buffer !== '') {
                outputBuffer.push({ type: 'plaintext', value: buffer })
                buffer = ''
            } else if (char === '\n') {
                if (outputBuffer[outputBuffer.length - 1]?.type !== 'newline')
                    outputBuffer.push({ type: 'newline', value: '\n' })
            }
        }

        if (buffer !== '')
            outputBuffer.push({ type: 'plaintext', value: buffer })
        
        for (const chunk of outputBuffer) {
            yield chunk
        }
    }

    console.log(rawChunks)
}