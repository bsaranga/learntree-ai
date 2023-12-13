<script setup lang="ts">
import { ref, type Ref } from '@vue/reactivity';
import PlayingAround from './components/PlayingAround.vue'
import TodoApp from './components/TodoApp.vue';
import { getUserInfo, login } from './services/AuthService';

const loggedIn: Ref<boolean> = ref(false);

login("bsaranga@gmail.com", "Complexnumbers&123")

getUserInfo().then(res => {
  if (res == false) {
    loggedIn.value = false;
  } else loggedIn.value = true;
});

</script>

<template>
  <!--<PlayingAround />-->
  <TodoApp v-if="loggedIn"/>
  <div v-else>
    Not logged in...
  </div>
</template>