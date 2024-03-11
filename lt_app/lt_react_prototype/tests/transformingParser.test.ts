import { test, expect } from 'vitest'
import streamer from './testUtils'

interface ITransformedChunk {
    type: 'plaintext' | 'newline',
    value: string | null
}

function* transformer(stream: Generator<string>): Generator<ITransformedChunk> {
    for (const value of stream) {
        let buffer = ''
        const outputBuffer: ITransformedChunk[] = []

        for (const char of value) {
            if (char !== '\n') {
                buffer += char
            } else outputBuffer.push({ type: 'newline', value: null })
        }

        if (buffer !== '')
            outputBuffer.push({ type: 'plaintext', value: buffer })
        
        for (const chunk of outputBuffer) {
            yield chunk
        }
    }
}

test('Streamer outputs all chunks of data', () => {
    const dataToBeStreamed = ['chunk1', 'chunk2', 'chunk3']
    const stream = streamer(dataToBeStreamed)
    const streamedData: string[] = []

    for (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(dataToBeStreamed)
})

test('Streamer transforms all chunks of data', () => {
    const dataToBeStreamed = ['chunk1', 'chunk2', 'chunk3']

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData = [
        { type: 'plaintext', value: 'chunk1' },
        { type: 'plaintext', value: 'chunk2' },
        { type: 'plaintext', value: 'chunk3' }
    ]

    for (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})

test('Streamer detects newlines', () => {
    const dataToBeStreamed = ['chunk1', '\n', 'chunk2', 'chunk3']

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData: ITransformedChunk[] = [
        { type: 'plaintext', value: 'chunk1' },
        { type: 'newline', value: null },
        { type: 'plaintext', value: 'chunk2' },
        { type: 'plaintext', value: 'chunk3' }
    ]

    for (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})