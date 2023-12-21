<script setup lang="ts">
import Button from './UtilityComponents/CustomButton.vue';


async function* Parser(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<string> {
	while (true) {
		const { value, done } = await reader.read();
		if (done) break;
		yield value;
	}
}

async function sseCall() {
    console.log('calling api')

    const response = await fetch('/api/stream/sse', {
        method: "GET",
    })

    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()

    for await (const topic of Parser(reader)) {
        console.log(topic)
    }
    
    reader.releaseLock();
    console.log('Lock released...')
}

async function getCall() {
    const response = await fetch('/api/stream/test')

    response.json().then(res => console.log(res))
}

</script>

<template>
    <div class="self-center">
        <Button size="small" class="mt-6" @click="sseCall()">SSE Call</Button>
        <Button size="small" class="mt-6" @click="getCall()">GET Call</Button>
    </div>
</template>