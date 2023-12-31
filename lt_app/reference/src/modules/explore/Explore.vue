<script setup lang="ts">
import topicParser from '@/parsers/topicParser';
import { Input, Button } from 'ant-design-vue';
import { ref } from 'vue';

const topic = ref('atoms');
const field = ref('physics');

async function explore() {
  const response = await fetch('/gpt/topics/stream', {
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
  }
  
  reader.releaseLock();
  console.log('Lock released...')
}
</script>

<template>
    <div class="mx-4 flex flex-col justify-between">
        <div class="flex gap-2 px-72">
            <Input v-model:value="topic" placeholder="Topic"/>
            <Input v-model:value="field" placeholder="Field"/>
            <Button type="primary" @click="explore">Explore</Button>
        </div>
    </div>
</template>