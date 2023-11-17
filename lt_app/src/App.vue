<script setup lang="ts">
import { ref } from '@vue/reactivity';
import type Topic from './models/topic';
import topicParser from './parsers/TopicParser';

const topic = ref<string>('electron');
const field = ref<string>('physics');

const list = ref<Topic>({ topics: ['abc', 'def', 'ghi'] });

async function prompt2() {
  const response = await fetch('http://localhost:8000/topics/stream', {
    method: "POST",
    body: JSON.stringify({
    "input": {
      "topic": topic.value,
      "field": field.value
    }})
  })

  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()

  for await (const topic of topicParser(reader)) {
    console.log(topic)
    list.value = topic
  }
  
  reader.releaseLock();
  console.log('Lock released...')
}

</script>

<template>
  <div class="font-bold text-xl">Langchain tests</div>
  <div class="flex flex-col">
    <label class="text-sm font-medium">Topic</label>
    <input class="rounded-sm border border-slate-400 w-[200px]" type="text" :value="topic" @input="event => topic = (event.target as any).value">
  </div>
  <div class="flex flex-col">
    <label class="text-sm font-medium">Field</label>
    <input class="rounded-sm border border-slate-400 w-[200px]" type="text" :value="field" @input="event => field = (event.target as any).value">
  </div>
  <button class="bg-slate-400 px-3 py-1 rounded-sm hover:bg-slate-500 active:bg-slate-300" @click="prompt2">Prompt</button>

  <ul class="ml-4 mt-2">
    <li v-for="topic in list.topics">{{ topic }}</li>
  </ul>
</template>

<style scoped>

</style>
