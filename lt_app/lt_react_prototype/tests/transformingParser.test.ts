import { test, expect } from 'vitest'
import streamer from './testUtils'

test('Streamer outputs all chunks of data', () => {
    const dataToBeStreamed = ['chunk1', 'chunk2', 'chunk3']
    const stream = streamer(dataToBeStreamed)
    const streamedData: string[] = []

    for (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(dataToBeStreamed)
})