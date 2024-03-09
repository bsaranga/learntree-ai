import { b } from 'vitest/dist/suite-WwpgKT7k'
import { meiosis } from '../data/sample_llm_stream_chunks/Explanations'
import { test, expect } from 'vitest'

interface FormattedChunk {
    type: 'plain' | 'bold'
    value: string
}

test('Test 1', () => {
    const formatted: FormattedChunk[] = [];
    let boldTrigger = false;
    let boldBuffer = '';
    let consecutiveHashCount = 0
    let normalChunk = ''
    for (const chunk of streamer(meiosis)) {
        
        chunk.split('').forEach((char) => {
            if (char === '#')
                consecutiveHashCount++
            if (consecutiveHashCount === 2) {
                boldTrigger = !boldTrigger
                consecutiveHashCount = 0
            }

            if (boldTrigger && char !== '#') {
                boldBuffer += char
            }

            if (boldBuffer.length > 0 && !boldTrigger) {
                formatted.push({type: 'bold', value: boldBuffer})
                boldBuffer = ''
                boldTrigger = false
            }

            if (char !== '#' && consecutiveHashCount === 0 && boldBuffer.length === 0 && !boldTrigger) {
                normalChunk += char
            }
        })

        formatted.push({type: 'plain', value: normalChunk})
        normalChunk = ''
    }
    console.log(formatted)
    expect(1).toBe(1)
})

function* streamer(chunkArray: string[]) {
    for (let i = 0; i < chunkArray.length; i++) {
        yield chunkArray[i]
    }
}