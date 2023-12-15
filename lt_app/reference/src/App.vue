<script setup lang="ts">
import Button from './components/UtilityComponents/Button.vue';
import { logout } from './services/AuthService';
import { useAuthStore } from './stores/authState';
import { useRouter } from 'vue-router';

const router = useRouter();
const authState = useAuthStore();

function logoutHandler() {
  logout().then(res => {
    if (typeof(res) == 'boolean') {
      if (res) {
        authState.setAuthenticationState(false);
        router.push("/login");
      }
    } else console.error('An error occurred while logging out...');
  })
}

</script>

<template>
  <!--<PlayingAround />-->
  <div class="flex flex-col gap-3 h-screen bg-slate-200">
    <div class="flex justify-between px-6 max-h-fit w-screen bg-white py-1 shadow-md">
      <div>LearnTree</div>
      <Button v-if="authState.isAuthenticated" class="w-[6rem]" @click="logoutHandler">Logout</Button>
    </div>
    <RouterView></RouterView>
  </div>
</template>