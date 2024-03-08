import { test, expect } from 'vitest'

function* streamer(chunks: string[]) {
    let count = 0;
    while (count < chunks.length) {
        yield chunks[count];
        count++;
    }
}

function fakeLLMResponse() {
    return streamer([
        'xfdss',
        'yscd',
        'zsd',
        '0sa11',
        'xa#',
        '#S',
        'tart',
        'Ci',
        'tation#',
        '#\n',
        'c1',
        'c2',
        'c3',
        'c4',
        '##',
        'd1',
        'd2',
        'd3',
        'd4',
    ]);
}

test('Collect citations', () => {
    const citations = [];

    expect(citations).toMatchObject(['c1c2c3c4', 'd1d2d3d4']);
})