import { transformer, ITransformedChunk } from '../src/parsers/transformers'
import { test, expect } from 'vitest'
import streamer from './testUtils'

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
    const dataToBeStreamed = ['chunk1', '\n\n', 'chunk2', 'chunk3', '\n\nchunk4']

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData: ITransformedChunk[] = [
        { type: 'plaintext', value: 'chunk1' },
        { type: 'newline', value: null },
        { type: 'plaintext', value: 'chunk2' },
        { type: 'plaintext', value: 'chunk3' },
        { type: 'newline', value: null },
        { type: 'plaintext', value: 'chunk4' },
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})