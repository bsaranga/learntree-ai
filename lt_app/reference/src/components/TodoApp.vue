<script setup lang="ts">
import {Button} from 'ant-design-vue';
import { Subject } from 'rxjs';

const streamingSubject = new Subject();
streamingSubject.subscribe(res => console.log(res));

async function* TextStreamReader(reader: ReadableStreamDefaultReader<string>): AsyncGenerator<string> {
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
    
    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();

    for await (const topic of TextStreamReader(reader)) {
        streamingSubject.next(topic);
    }
    
    reader.releaseLock();
}

async function getCall() {
    const response = await fetch('/api/stream/test')

    response.json().then(res => console.log(res))
}

</script>

<template>
    <div class="self-center">
        <Button type="primary" class="mt-6" @click="sseCall()">SSE Call</Button>
        <Button type="primary" class="mt-6" @click="getCall()">GET Call</Button>
    </div>
</template>