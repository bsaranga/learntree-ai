import { test } from 'vitest'

function streamer() {
    let count = 0;
    console.log('streaming...')
    const streamer = setInterval(() => {
        count++;
        console.log('Streaming...');
        if (count === 10) {
            clearInterval(streamer);
        }
    }, 100)
}

test('Testing streamer...', () => {
    streamer();
})
