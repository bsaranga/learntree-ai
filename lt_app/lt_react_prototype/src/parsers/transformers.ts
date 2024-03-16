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
        limit: 2,
        decrement: false,
        characters: {
            '$': {
                count: 0,
                limit: 2,
                decrement: false,
                update: function (char: string) {
                    if (this.count === this.limit)
                    this.decrement = true;

                    if (this.count === 1 && char != '$')
                        this.limit = 1;

                    if (!this.decrement && char === '$' && this.count < this.limit) {
                        this.count += 1;
                    } else if (this.decrement && char === '$' && this.count > 0) {
                        this.count -= 1;
                        if (this.count === 0) {
                            this.limit = 2;
                            this.decrement = false;
                        }
                    }
                }
            }
        },
        updateState: function (char: string) {
            this.characters['$'].update(char)
        },
        getStreamState(): ITextType {
            if (this.characters['$'].count > 0) return 'math'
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