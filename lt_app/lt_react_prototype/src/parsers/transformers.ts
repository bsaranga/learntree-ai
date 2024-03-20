export type IChunkType = 'plaintext' | 'newline' | 'math' | 'citation'

export interface ITransformedChunk {
    type: IChunkType,
    value: string | object
}

export async function* transformer(stream: AsyncGenerator<string>): AsyncGenerator<ITransformedChunk> {
    const rawChunks = []; //DEBUG ONLY
    const state = {
        buffer: "" as string,
        outputBuffer: [] as ITransformedChunk[],
        referenceChars: ['\n', '$', '%'],
        jsonMode: false,
        characters: {
            '$': {
                count: 0,
                limit: 2,
                decrement: false,
                update: function (char: string) {
                    if (this.count === this.limit) {
                        this.decrement = true;
                    }

                    // Not a double dollar scenario
                    if (this.count === 1 && char != '$') {
                        this.limit = 1;
                    }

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
            },
            '%': {
                count: 0,
                mode: '',
                limit: 3,
                outerRef: null,
                decrement: false,
                update: function (char: string) {
                    if (this.count === this.limit) {
                        this.decrement = true;
                    }

                    // Not a triple percentage scenario
                    if (this.count === 2 && char != '%') {
                        this.limit = 2;
                    }

                    if (!this.decrement && char === '%' && this.count < this.limit) {
                        this.count += 1;

                        // set the mode based on the count
                        switch (this.count) {
                            case 2:
                                this.outerRef.jsonMode = true;
                                this.mode = 'citation_mode';
                                break;
                            case 3:
                                this.outerRef.jsonMode = true;
                                this.mode = 'reference_mode'
                                break;
                        }
                    } else if (this.decrement && char === '%' && this.count > 0) {
                        this.count -= 1;
                        // reset state
                        if (this.count === 0) {
                            this.limit = 3;
                            this.decrement = false;
                            this.outerRef.jsonMode = false;
                        }
                    }
                }
            }
        },
        initializeOuterRef: function () {
            this.characters['%'].outerRef = this;
        },
        updateState: function (char: string) {
            this.characters['$'].update(char)
            this.characters['%'].update(char)
        },
        getChunkType(): IChunkType {
            if (this.characters['$'].count > 0) return 'math'
            else return 'plaintext'
        },
        nextIter: function () {
            this.buffer = ''
            this.outputBuffer = []
        }
    }

    state.initializeOuterRef();
    
    for await (let value of stream) {

        rawChunks.push(value); //DEBUG ONLY

        state.nextIter();

        if (state.getChunkType() === 'math')
            value = value.replace(/\n/g, '\\n');

        for (const char of value) {

            if (!state.referenceChars.includes(char) && !state.jsonMode) {
                state.buffer += char
            } else if (state.buffer !== '' && !state.jsonMode) {
                state.outputBuffer.push({ type: state.getChunkType(), value: state.buffer })
                state.buffer = ''
            } else if (state.getChunkType() != 'math' && char === '\n' && !state.jsonMode) {
                if (state.outputBuffer[state.outputBuffer.length - 1]?.type !== 'newline')
                    state.outputBuffer.push({ type: 'newline', value: '\n' })
            }

            state.updateState(char)
        }

        if (state.buffer !== '')
            state.outputBuffer.push({ type: state.getChunkType(), value: state.buffer })
        
        for (const chunk of state.outputBuffer) {
            yield chunk
        }
    }

    console.log(rawChunks)
}