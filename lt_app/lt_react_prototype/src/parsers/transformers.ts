export type ITextType = 'plaintext' | 'newline' | 'math'

export interface ITransformedChunk {
    type: ITextType,
    value: string
}

export async function* transformer(stream: AsyncGenerator<string>): AsyncGenerator<ITransformedChunk> {
    let rawChunks = ''; //DEBUG ONLY
    const referenceChars = ['\n', '$'];
    const charTable = {
        '$': 0,
        updateState: function (char: string) {
            if (char === '$' && this['$'] < 1) {
                this['$'] += 1;
            } else if (char === '$' && this['$'] > 0) {
                this['$'] -= 1;
            }
        },
        getStreamState(): ITextType {
            if (this['$'] === 1) return 'math'
            else return 'plaintext'
        }
    }
    
    for await (let value of stream) {
        rawChunks += value; //DEBUG ONLY

        let buffer = ''
        const outputBuffer: ITransformedChunk[] = []

        if (charTable.getStreamState() === 'math')
            value = value.replace(/\n/g, '\\n');

        for (const char of value) {

            if (!referenceChars.includes(char)) {
                buffer += char
            } else if (buffer !== '') {
                outputBuffer.push({ type: charTable.getStreamState(), value: buffer })
                buffer = ''
            } else if (charTable.getStreamState() != 'math' && char === '\n') {
                if (outputBuffer[outputBuffer.length - 1]?.type !== 'newline')
                    outputBuffer.push({ type: 'newline', value: '\n' })
            }

            charTable.updateState(char)
        }

        if (buffer !== '')
            outputBuffer.push({ type: charTable.getStreamState(), value: buffer })
        
        for (const chunk of outputBuffer) {
            yield chunk
        }
    }

    console.log(rawChunks)
}