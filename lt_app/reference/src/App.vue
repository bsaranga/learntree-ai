<script setup lang="ts">
import { ref, type Ref } from '@vue/reactivity';
import PlayingAround from './components/PlayingAround.vue'
import TodoApp from './components/TodoApp.vue';
import Login from './components/todoAppComponents/Login.vue'
import { getUserInfo } from './services/AuthService';

const loggedIn: Ref<boolean> = ref(false);

getUserInfo().then(res => {
  if (res == false) {
    loggedIn.value = false;
  } else loggedIn.value = true;
});

function postLogInCheck() {
  getUserInfo().then(res => {
    if (res == false) {
      loggedIn.value = false;
    } else loggedIn.value = true;
  });
}

</script>

<template>
  <div class="flex flex-col gap-3 justify-center items-center h-screen bg-slate-200">
    <TodoApp v-if="loggedIn"/>
    <Login @logged-in="postLogInCheck()" v-else />
  </div>
  <!--<PlayingAround />-->
</template>