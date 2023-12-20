<script setup lang="ts">
import { logout } from '@/services/AuthService';
import { useAuthStore } from '@/stores/authState';
import { useRouter } from 'vue-router';
import Button from './UtilityComponents/CustomButton.vue';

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
    <div class="flex justify-between px-6 max-h-fit w-screen bg-white py-1 shadow-md">
        <div class="flex h-10">
            <img class="h-10 self-center" src="../assets/favicons/android-chrome-512x512.png">
            <div class="font-learntree font-medium text-[1.5rem] ml-1 text-[#ff5050] self-center">LearnTree</div>
        </div>
        <Button size="small" v-if="authState.isAuthenticated" class="w-[6rem]" @click="logoutHandler">Logout</Button>
    </div>
</template>