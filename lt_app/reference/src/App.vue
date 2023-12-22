<script setup lang="ts">
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context';
import Header from './components/Header.vue';
import { useAuthStore } from './stores/authState';
import { ConfigProvider, theme } from 'ant-design-vue';

const { darkAlgorithm } = theme;

const themeConfig: ThemeConfig = {
  algorithm: darkAlgorithm,
  token: {
    colorPrimary: '#00b96b',
    fontFamily: 'Noto Sans',
    fontSize: 12
  }
}

const authState = useAuthStore();

</script>

<template>
  <ConfigProvider :theme="themeConfig">
    <div class="flex flex-col gap-3 h-screen bg-slate-200">
      <Header v-if="authState.isAuthenticated"></Header>
      <RouterView></RouterView>
    </div>
  </ConfigProvider>
</template>