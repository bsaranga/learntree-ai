<script setup lang="ts">
const props = defineProps<{
    color: string,
    swatchName: string
}>();
</script>

<template>
    <div class="p-2 w-36 h-36 bg-white flex flex-col justify-between items-center rounded-sm shadow-md">
        <div class="w-24 h-24 rounded-sm" :class="props.color"></div>
        <div class="text-sm font-medium text-slate-600">{{props.swatchName}}</div>
    </div>
</template>