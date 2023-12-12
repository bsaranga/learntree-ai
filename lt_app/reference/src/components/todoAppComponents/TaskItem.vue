<script setup lang="ts">
import type Task from '@/models/Task';
import { ref, type Ref } from '@vue/reactivity';
defineProps<{
  task: Task
}>()

const taskStatus: Ref<boolean> = ref(false);

function getTaskStatus(task: Task) {
  switch (task.status) {
    case 'pending':
      return "Pending"
    default:
      return "Completed";
  }
}

function markAsComplete(task: Task) {
  task.status = taskStatus.value ? 'completed' : 'pending'
  task.completedDate = new Date().toLocaleDateString(undefined, {
    year:'numeric', 
    month: 'short', 
    day:'numeric', 
    hour: '2-digit', 
    minute: '2-digit'
  });
}
</script>

<template>
    <div class="rounded-sm border border-1 border-slate-400 w-[22rem] py-1 px-2">
      <div class="flex justify-between">
        <div :class="{ 'line-through': taskStatus }" class="font-semibold">{{ task.taskName }}</div>
        <div class="text-xs">{{ taskStatus ? task.completedDate : task.addedDate }}</div>
      </div>
      <div class="flex justify-between">
        <div class="text-sm">{{ getTaskStatus(task) }}</div>
        <input v-model="taskStatus" @change="markAsComplete(task)" type="checkbox" name="mark-as-complete">
      </div>
    </div>
</template>