<script setup lang="ts">
import Header from './components/Header.vue';
import { useAuthStore } from './stores/authState';

const authState = useAuthStore();

</script>

<template>
  <!--<PlayingAround />-->
  <div class="flex flex-col gap-3 h-screen bg-slate-200">
    <Header v-if="authState.isAuthenticated"></Header>
    <RouterView></RouterView>
  </div>
</template>