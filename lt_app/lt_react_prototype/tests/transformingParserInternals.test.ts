import streamer from './testUtils'
import { test, expect } from 'vitest'
import { stateContainer } from '../src/parsers/transformerStateContainer'

test('Single dollar sign count is updated on state', async () => {
    const dataToBeStreamed = ['$', 'k', 'l', 'mn', 'o', '$', 'k']
    const state = stateContainer;
    
    const computedCountStates: number[] = [];
    const expectedCountStates: number[] = [1, 1, 1, 1, 1, 0, 0];

    const stream = streamer(dataToBeStreamed)

    for await (const chunk of stream) {
        chunk.split('').forEach((char) => {
            state.updateState(char)
        });

        computedCountStates.push(state.characters['$'].count)
    }

    expect(computedCountStates).toEqual(expectedCountStates)
});

test('Single dollar sign scenario limit state is as expected', async () => {
    const dataToBeStreamed = ['$', 'k', 'l', 'mn', 'o', '$', 'k']
    const state = stateContainer;
    
    const computedLimitStates: number[] = [];
    const expectedLimitStates: number[] = [2, 1, 1, 1, 1, 2, 2];

    const stream = streamer(dataToBeStreamed)

    for await (const chunk of stream) {
        chunk.split('').forEach((char) => {
            state.updateState(char)
        });

        computedLimitStates.push(state.characters['$'].limit)
    }

    expect(computedLimitStates).toEqual(expectedLimitStates)
});

test('Double dollar sign count is updated on state', async () => {
    const dataToBeStreamed = ['$', '$k', 'l', 'mn', 'o', '$', '$k']
    const state = stateContainer;
    
    const computedCountStates: number[] = [];
    const expectedCountStates: number[] = [1, 2, 2, 2, 2, 1, 0];

    const stream = streamer(dataToBeStreamed)

    for await (const chunk of stream) {
        chunk.split('').forEach((char) => {
            state.updateState(char)
        });

        computedCountStates.push(state.characters['$'].count)
    }

    expect(computedCountStates).toEqual(expectedCountStates)
});

test('Double dollar sign scenario limit state is as expected', async () => {
    const dataToBeStreamed = ['$', '$k', 'l', 'mn', 'o', '$', '$k']
    const state = stateContainer;
    
    const computedLimitStates: number[] = [];
    const expectedLimitStates: number[] = [2, 2, 2, 2, 2, 2, 2];

    const stream = streamer(dataToBeStreamed)

    for await (const chunk of stream) {
        chunk.split('').forEach((char) => {
            state.updateState(char)
        });

        computedLimitStates.push(state.characters['$'].limit)
    }

    expect(computedLimitStates).toEqual(expectedLimitStates)
});

test('Double dollar scenario decrement state is as expected', async () => {
    const dataToBeStreamed = ['$', '$k', 'l', 'mn', 'o', '$', '$k']
    const state = stateContainer;
    
    const computedDecrementorStates: boolean[] = [];
    const expectedDecrementorStates: boolean[] = [false, true, true, true, true, true, false];

    const stream = streamer(dataToBeStreamed)

    for await (const chunk of stream) {
        chunk.split('').forEach((char) => {
            state.updateState(char)
        });

        computedDecrementorStates.push(state.characters['$'].decrement)
    }

    expect(computedDecrementorStates).toEqual(expectedDecrementorStates)
});