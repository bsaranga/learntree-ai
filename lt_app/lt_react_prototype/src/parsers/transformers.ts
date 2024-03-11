export interface ITransformedChunk {
    type: 'plaintext' | 'newline',
    value: string | null
}

export async function* transformer(stream: AsyncGenerator<string>): AsyncGenerator<ITransformedChunk> {
    for await (const value of stream) {
        let buffer = ''
        const outputBuffer: ITransformedChunk[] = []

        for (const char of value) {
            if (char !== '\n') {
                buffer += char
            } else if (outputBuffer[outputBuffer.length - 1]?.type !== 'newline') {
                outputBuffer.push({ type: 'newline', value: null })
            }
        }

        if (buffer !== '')
            outputBuffer.push({ type: 'plaintext', value: buffer })
        
        for (const chunk of outputBuffer) {
            yield chunk
        }
    }
}