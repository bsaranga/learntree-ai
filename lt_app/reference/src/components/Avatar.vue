<script setup lang="ts">
import { Button, Popover } from 'ant-design-vue'
import { logout } from '@/services/AuthService';
import { useAuthStore } from '@/stores/authState';
import { useRouter } from 'vue-router';

const props = defineProps<{fullName: string}>();
const names = props.fullName.split(' ');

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
    <Popover :placement="'bottomRight'" :trigger="'hover'" :color="'white'" v-if="authState.isAuthenticated">
        <template #content>
          <div class="w-32 flex flex-col">
            <Button class="text-sm" type="link">Profile</Button>
            <Button class="text-sm" type="link">Settings</Button>
            <div class="border-b-2 my-1"></div>
            <Button class="text-sm" type="link" @click="logoutHandler">Logout</Button>
          </div>
        </template>
        <div class="font-learntree font-bold border-2 border-folly bg-red-50 hover:bg-red-100 rounded-full w-10 h-10 flex justify-center place-items-center">
            <div class="select-none">{{ names[0].charAt(0).toUpperCase() + names[1].charAt(0).toUpperCase() }}</div>
        </div>
    </Popover>
</template>