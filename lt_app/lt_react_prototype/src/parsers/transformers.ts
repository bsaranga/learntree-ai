import { stateContainer } from './transformerStateContainer'

export type IChunkType = 'plaintext' | 'newline' | 'math' | 'citation'

export interface ITransformedChunk {
    type: IChunkType,
    value: string | object
}

export async function* transformer(stream: AsyncGenerator<string>): AsyncGenerator<ITransformedChunk> {
    const rawChunks = []; //DEBUG ONLY
    
    const state = stateContainer;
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