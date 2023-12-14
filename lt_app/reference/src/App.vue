<script setup lang="ts">
import { ref, type Ref } from '@vue/reactivity';
import { getUserInfo } from './services/AuthService';
import Button from './components/UtilityComponents/Button.vue';

const loggedIn: Ref<boolean> = ref(false);

getUserInfo().then(res => {
  if (res == false) {
    loggedIn.value = false;
  } else loggedIn.value = true;
});

function logout() {
  fetch('/id/logout').then(res => {
    if (res.status == 200) {
      console.log('Logged out')
      loggedIn.value = false;
    }
  })
}

</script>

<template>
  <!--<PlayingAround />-->
  <div class="flex flex-col gap-3 justify-center items-center h-screen bg-slate-200">
    <Button v-if="loggedIn" class="w-[6rem] bg-red-400" @click="logout">Logout</Button>
    <RouterView></RouterView>
  </div>
</template>