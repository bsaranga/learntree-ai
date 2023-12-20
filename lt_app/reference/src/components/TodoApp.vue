<script setup lang="ts">
import type Task from '@/models/Task';
import { onMounted, ref, type Ref } from 'vue';
import TaskItem from './todoAppComponents/TaskItem.vue'
import TaskAdder from './todoAppComponents/TaskAdder.vue';
import fetchTodoItems from '@/services/TodoService';
import Button from './UtilityComponents/CustomButton.vue';

const currentTaskId: Ref<number> = ref(1);
const tasks: Ref<Task[]> = ref<Task[]>([]);

function setCurrentTaskId(type?: 'increment') {
    if (type && type == 'increment')
        currentTaskId.value++
    else {
        currentTaskId.value = tasks.value[tasks.value.length - 1].taskId
    }
}

onMounted(async () => {
    tasks.value.push(...await fetchTodoItems())
    setCurrentTaskId();
})

function taskAddedEventListener(incomingTask: Task) {
    incomingTask.taskId = currentTaskId.value + 1;
    setCurrentTaskId('increment');
    tasks.value.push(incomingTask)
}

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
        <h1 class="text-xl">Todo App</h1>
        <div class="flex flex-col gap-1">
            <TaskItem :task="task" v-for="task in tasks" />
        </div>
        <TaskAdder @task-added="taskAddedEventListener" />
        <Button size="small" class="mt-6" @click="sseCall()">SSE Call</Button>
        <div>
            <Button size="small" class="mt-6" @click="getCall()">GET Call</Button>
        </div>
    </div>
</template>