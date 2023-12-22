<script setup lang="ts">
import { useThemeStore } from '@/stores/themeStore';
import { Button, Switch } from 'ant-design-vue'

const themeStore = useThemeStore();

function toggleDarkMode(checked: boolean | string | number, event: Event) {
  console.log(checked);
  themeStore.setDarkMode(checked as boolean);
}

</script>

<template>
  <div class="bg-white dark:bg-slate-600 shadow-md mx-4 h-screen mb-4 rounded-md">
    <Switch v-model:checked="themeStore.darkMode" @change="toggleDarkMode" />
    <div class="px-6 py-4">
        <p class="font-learntree font-medium text-2xl">Buttons</p>
        <div class="mt-2 flex flex-col gap-2">
          <Button :type="'primary'">hello</Button>
        </div>
    </div>
  </div>
</template>