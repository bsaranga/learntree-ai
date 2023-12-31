<script setup lang="ts">
import { Button, Tabs, TabPane } from 'ant-design-vue';
import { Subject } from 'rxjs';
import topicParser from '../parsers/topicParser';
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const tabActiveKey = ref(route.name?.toString() ?? '1');

function tabRouteChange(key: string|number) {
  if (key === '1')
    router.push('/explore');
  if (key === '2')
    router.push('/lpath');
  if (key === '3')
    router.push('/mmap');
}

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

async function prompt2() {
  const response = await fetch('/gpt/topics/stream', {
    method: "POST",
    body: JSON.stringify({
    "input": {
      "topic": "atoms",
      "field": "physics"
    }})
  })

  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()

  for await (const topic of topicParser(reader)) {
    console.log(topic)
  }
  
  reader.releaseLock();
  console.log('Lock released...')
}
</script>

<template>
  <div class="h-screen mb-2 mx-2 flex flex-col">
    <div class="bg-white flex-1 rounded-md">
      <Tabs v-model:active-key="tabActiveKey" @change="ev => tabRouteChange(ev)" centered>
        <TabPane key="1" tab="Explore">
          <div>
            <Button type="primary" @click="sseCall()">SSE Call</Button>
            <Button type="primary" @click="getCall()">GET Call</Button>
            <Button type="primary" @click="prompt2()">OpenAI Call</Button>
          </div>
        </TabPane>
        <TabPane key="2" tab="Learning Path">Learning path content</TabPane>
        <TabPane key="3" tab="Mind Map">Mind map content</TabPane>
      </Tabs>
    </div>
  </div>
</template>