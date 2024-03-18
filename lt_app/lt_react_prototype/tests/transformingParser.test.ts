import { transformer, ITransformedChunk } from '../src/parsers/transformers'
import { test, expect } from 'vitest'
import streamer from './testUtils'
import { citations_example, electric_fields_1, photon_energy, photon_energy_double_dollar, pockels } from '../data/sample_llm_stream_chunks/Explanations'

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
        { type: 'newline', value: '\n' },
        { type: 'plaintext', value: 'chunk2' },
        { type: 'plaintext', value: 'chunk3' },
        { type: 'newline', value: '\n' },
        { type: 'plaintext', value: 'chunk4' },
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})

test('Streamer detects newlines and plaintext', async () => {
    const dataToBeStreamed = pockels;

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData: ITransformedChunk[] = [
        { type: 'plaintext', value: ' control' },
        { type: 'plaintext', value: ' light' },
        { type: 'plaintext', value: ' polarization' },
        { type: 'plaintext', value: '.' },
        { type: 'newline', value: '\n' },
        { type: 'plaintext', value: 'Math' },
        { type: 'plaintext', value: 'em' },
        { type: 'plaintext', value: 'atically' },
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})

test('Streamer detects math', async () => {
    const dataToBeStreamed = electric_fields_1;

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData: ITransformedChunk[] = [
        { type: 'plaintext', value: 'An' },
        { type: 'plaintext', value: ' electric' },
        { type: 'plaintext', value: ' field' },
        { type: 'plaintext', value: ',' },
        { type: 'plaintext', value: ' den' },
        { type: 'plaintext', value: 'oted' },
        { type: 'plaintext', value: ' as' },
        { type: 'plaintext', value: ' ' },
        { type: 'math', value: '\\\\' },
        { type: 'math', value: 'vec' },
        { type: 'math', value: '{' },
        { type: 'math', value: 'E' },
        { type: 'math', value: '}' },
        { type: 'plaintext', value: ',' },
        { type: 'plaintext', value: ' is' },
        { type: 'plaintext', value: ' a' },
        { type: 'plaintext', value: ' vector' },
        { type: 'plaintext', value: ' field' },
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})

test('Streamer detects greek nu character', async () => {
    const dataToBeStreamed = photon_energy;

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData: ITransformedChunk[] = [
        { type: 'plaintext', value: ' the' },
        { type: 'plaintext', value: ' formula' },
        { type: 'plaintext', value: ' ' },
        { type: 'math', value: 'E' },
        { type: 'math', value: ' =' },
        { type: 'math', value: ' h' },
        { type: 'math', value: '\\\\n' },
        { type: 'math', value: 'u' },
        { type: 'plaintext', value: ',' },
        { type: 'plaintext', value: ' where' },
        { type: 'plaintext', value: ' ' },
        { type: 'math', value: 'E' },
        { type: 'plaintext', value: ' is' },
        { type: 'plaintext', value: ' the' },
        { type: 'plaintext', value: ' energy' }
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})

test('Streamer detects math within double dollar', async () => {
    const dataToBeStreamed = photon_energy_double_dollar;

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData: ITransformedChunk[] = [
        { type: 'plaintext', value: ' the' },
        { type: 'plaintext', value: ' formula' },
        { type: 'plaintext', value: ' ' },
        { type: 'math', value: 'E' },
        { type: 'math', value: ' =' },
        { type: 'math', value: ' h' },
        { type: 'math', value: '\\\\n' },
        { type: 'math', value: 'u' },
        { type: 'plaintext', value: ',' },
        { type: 'plaintext', value: ' where' },
        { type: 'plaintext', value: ' ' },
        { type: 'math', value: 'E' },
        { type: 'plaintext', value: ' is' },
        { type: 'plaintext', value: ' the' },
        { type: 'plaintext', value: ' energy' }
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})

test('Streamer detects citations', async () => {
    const dataToBeStreamed = citations_example;

    const stream = transformer(streamer(dataToBeStreamed))
    const streamedData: ITransformedChunk[] = []
    const expectedData: ITransformedChunk[] = [
        { type: 'plaintext', value: ' Roman' },
        { type: 'plaintext', value: ' liberty' },
        { type: 'plaintext', value: '.' },
        { type: 'newline', value: "" },
        { type: 'newline', value: "" },
        { type: 'citation', value: {
            "cited_text": "'Julius Caesar was ...",
            "url": "'https://en.wikipedia.org/wiki/Assassination_of_Julius_Caesar'"
        }},
        { type: 'citation', value: {
            "cited_text": " 'According to Suetonius, ...",
            "url": " 'https://en.wikipedia.org/wiki/Assassination_of_Julius_Caesar'"
        }},
    ]

    for await (const chunk of stream) {
        streamedData.push(chunk)
    }

    expect(streamedData).toEqual(expectedData)
})