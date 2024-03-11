import { wavefronts } from '../data/sample_llm_stream_chunks/Explanations'
import { test, expect } from 'vitest'
import streamer from './testUtils';

test('Test 1', () => {

    const streamingState = {
        buffer: '',
        newLineTrigger: false,
    }

    const stream = streamer(wavefronts);

    for (const chunk of stream) {
        console.log(formatter2(chunk, streamingState));
    }
    expect(1).toBe(1)
})

function formatter2(chunk: string, state: any) {
    
    for (const char of chunk) {
        if (char != '\n') {
            state.buffer += char;
        } else {
            state.newLineTrigger = true;
        }
    }

    if (!state.newLineTrigger) {
        const bufferCopy = state.buffer;
        state.buffer = '';
        return { type: 'plaintext', value: bufferCopy }
    } else {
        state.newLineTrigger = false;
        return { type: 'newline', value: '' }
    }
}