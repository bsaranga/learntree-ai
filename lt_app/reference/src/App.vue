<script setup lang="ts">
import Button from './components/UtilityComponents/Button.vue';
import { useAuthStore } from './stores/authState';
import { useRouter } from 'vue-router';

const router = useRouter();
const authState = useAuthStore();

function logout() {
  fetch('/id/logout').then(res => {
    if (res.status == 200) {
      authState.setAuthenticationState(false);
      router.push("/login");
    }
  })
}

</script>

<template>
  <!--<PlayingAround />-->
  <div class="flex flex-col gap-3 justify-center items-center h-screen bg-slate-200">
    <Button v-if="authState.isAuthenticated" class="w-[6rem] bg-red-400" @click="logout">Logout</Button>
    <RouterView></RouterView>
  </div>
</template>