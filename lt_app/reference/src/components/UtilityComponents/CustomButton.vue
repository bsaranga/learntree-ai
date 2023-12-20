<script setup lang="ts">
const props = defineProps<{
    size: 'small' | 'medium' | 'large'
}>()

console.log(props.size)
</script>

<template>
    <button class="w-[18rem] bg-blue-400 px-4 py-2 rounded-sm text-sm font-semibold text-white hover:bg-blue-300 active:bg-blue-500">
        <slot></slot>
    </button>
</template>