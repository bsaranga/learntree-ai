<script setup lang="ts">
import type Task from '@/models/Task';
import { onMounted, ref, type Ref } from 'vue';
import TaskItem from './todoAppComponents/TaskItem.vue'
import TaskAdder from './todoAppComponents/TaskAdder.vue';
import fetchTodoItems from '@/services/TodoService';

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
</script>

<template>
    <div class="flex flex-col gap-6 justify-center items-center h-screen bg-slate-200">
        <h1 class="text-xl">Todo App</h1>
        <div class="flex flex-col justify-start gap-1">
            <TaskItem :task="task" v-for="task in tasks" />
        </div>
        <TaskAdder @task-added="taskAddedEventListener" />
    </div>
</template>