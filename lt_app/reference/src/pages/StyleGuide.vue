<script setup lang="ts">
import { useThemeStore } from '@/stores/themeStore';
import { Button, Switch } from 'ant-design-vue'
import ColorSwatch from '../components/UtilityComponents/ColorSwatch.vue';

const themeStore = useThemeStore();

</script>

<template>
  <div class="bg-slate-100 dark:bg-slate-600 shadow-md mx-4 h-screen mb-4 rounded-md p-10 flex flex-col">
    <div class="flex space-x-2 justify-center items-center">
      <div class="font-semibold">Dark Mode</div>
      <Switch v-model:checked="themeStore.darkMode" @change="ev => themeStore.setDarkMode(ev as boolean)"/>
    </div>
    <div class="p-3 mt-2 flex flex-col">
      <div class="text-2xl font-medium">Typography</div>
      <div class="ml-2 mt-2">
        <div class="text-xs">The quick fox jumped over the brown x</div>
        <div class="text-sm">The quick fox jumped over the brown x</div>
        <div class="text-base">The quick fox jumped over the brown x</div>
        <div class="text-lg">The quick fox jumped over the brown x</div>
        <div class="text-xl">The quick fox jumped over the brown x</div>
      </div>
    </div>
    <div class="p-3 mt-2 flex flex-col">
      <div class="text-2xl font-medium">Colors</div>
      <div class="ml-2 mt-2">
        <ColorSwatch color="bg-slate-600" swatch-name="bg-slate-600" />
      </div>
    </div>
  </div>
</template>