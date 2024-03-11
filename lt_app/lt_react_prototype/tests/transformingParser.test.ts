import { test, expect } from 'vitest'
import streamer from './testUtils'

interface ITransformedChunk {
    type: 'plaintext' | 'newline',
    value: string | null
}

async function* transformer(stream: AsyncGenerator<string>): AsyncGenerator<ITransformedChunk> {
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

test('Streamer outputs all chunks of data', async () => {
    const dataToBeStreamed = ['chunk1', 'chunk2', 'chunk3']
    const stream = streamer(dataToBeStreamed)
    const streamedData: string[] = []

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(dataToBeStreamed)
})

test('Streamer transforms all chunks of data', async () => {
    const dataToBeStreamed = ['chunk1', 'chunk2', 'chunk3']

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData = [
        { type: 'plaintext', value: 'chunk1' },
        { type: 'plaintext', value: 'chunk2' },
        { type: 'plaintext', value: 'chunk3' }
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})

test('Streamer detects newlines', async () => {
    const dataToBeStreamed = ['chunk1', '\n\n', 'chunk2', 'chunk3']

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData: ITransformedChunk[] = [
        { type: 'plaintext', value: 'chunk1' },
        { type: 'newline', value: null },
        { type: 'plaintext', value: 'chunk2' },
        { type: 'plaintext', value: 'chunk3' }
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})