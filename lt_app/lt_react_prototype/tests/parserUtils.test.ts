import { wavefronts } from '../data/sample_llm_stream_chunks/Explanations'
import { test, expect } from 'vitest'

interface FormattedChunk {
    type: 'plain' | 'equation'
    value: string
}

test('Test 1', () => {

    const streamingState = {
        equationTrigger: false,
        equationBuffer: '',
        plainBuffer: '',
    }

    for (const chunk of streamer(wavefronts)) {
        console.log(formatter(chunk, streamingState))   
    }
    expect(1).toBe(1)
})

function formatter(chunk, state) {
    let consecutiveHashCount = 0;

    for (const char of chunk) {
        if (char === '$') {
            consecutiveHashCount++;
        }

        if (consecutiveHashCount === 2) {
            state.equationTrigger = !state.equationTrigger;
            consecutiveHashCount = 0;
        }

        if (state.equationTrigger && char !== '$') {
            state.equationBuffer += char;
        }

        if (state.equationBuffer.length > 0 && !state.equationTrigger) {
            const bufferCopy = state.equationBuffer;
            state.equationBuffer = '';
            return { type: 'equation', value: bufferCopy };
        }

        if (char !== '$' && consecutiveHashCount === 0 && state.equationBuffer.length === 0 && !state.equationTrigger) {
            state.plainBuffer += char;
        }
    }

    if (state.plainBuffer !== '') {
        const bufferCopy = state.plainBuffer;
        state.plainBuffer = '';
        return { type: 'plain', value: bufferCopy };
    }
}

function* streamer(chunkArray: string[]) {
    for (let i = 0; i < chunkArray.length; i++) {
        yield chunkArray[i]
    }
}