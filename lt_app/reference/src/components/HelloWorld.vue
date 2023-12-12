<script setup lang="ts">
defineProps<{
  msg: string
}>()
</script>

<template>
  <div class="p-6 border-2 rounded-md border-blue-600 bg-teal-100 w-max h-max">
    <h1 class="text-2xl font-semibold">{{ msg }}</h1>
    <h3>
      You’ve successfully created a project with
      <a href="https://vitejs.dev/" target="_blank" rel="noopener">Vite</a> +
      <a href="https://vuejs.org/" target="_blank" rel="noopener">Vue 3</a>.
    </h3>
  </div>
</template>

<style scoped>
a {
  color: rgb(0, 107, 221);
  text-decoration: underline;
  font-weight: 600;
}

a:hover {
  color: rgb(44, 146, 254);
}
</style>