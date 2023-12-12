<script setup lang="ts">
import { ref, type Ref } from 'vue';
import type Task from '@/models/Task';

const emit = defineEmits<{(e: 'taskAdded', data: Task): void}>()

const taskName: Ref<string> = ref('');

function emitAddTaskEvent() {
    emit('taskAdded', {
        taskId: 0,
        status: 'pending',
        taskName: taskName.value,
        addedDate: 'Today'
    })
    
    taskName.value = ''
}
</script>

<template>
    <div class="flex gap-2">
        <input v-model="taskName" class="w-[18rem] p-1 rounded-sm outline-1 outline-blue-500" type="text" placeholder="Type a task here...">
        <button class="bg-blue-400 px-4 rounded-sm text-sm font-semibold text-white hover:bg-blue-300 active:bg-blue-500" @click="emitAddTaskEvent" @keyup.enter="emitAddTaskEvent">Add</button>
    </div>
</template>