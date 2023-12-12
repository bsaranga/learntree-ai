<script setup lang="ts">
import { nextTick, ref, type Ref } from 'vue';
import HelloWorld from './HelloWorld.vue'

let localState: Ref<number> = ref(0);
let toggleState: Ref<boolean> = ref(false);
let listOfEmojis: Ref<string[]> = ref(['😐','🥳','😉','🎂','🍰','👶','📖','😘','🤣','🎈','👏','🎊'])
let scalingFactor: Ref<number> = ref(1);

let appName: Ref<string> = ref("my-vue-app");

function scalingFactorChange({ target }:any) {
  scalingFactor.value = Number((target as HTMLInputElement).value)
}

function setToggleState() {
  toggleState.value = !toggleState.value
}

function fontSize(index: number) {
  return { fontSize: 14 + (0.005 * scalingFactor.value * Math.pow(index, 3)) + 'px' }
}
  
async function onValueChange(event: MouseEvent) {
  localState.value = Number((event.target as HTMLInputElement).value)
  await nextTick();
}

function renderCount() {
  console.log('rendered');
}
</script>

<template>
  {{ renderCount() }}
  <div class="flex flex-col gap-6 justify-center items-center h-screen bg-slate-200">
    <div>
      <span :key="index" v-for="(_, index) in 10">🎈</span>
    </div>
    <div :id="'dynamic_' + localState.toString()">{{ localState }}</div>
    <HelloWorld msg="You did it!" />
    <label class="flex space-x-2">
      <span class="text-sm">Dynamic Id</span>
      <input @click="onValueChange" class="w-12" type="number" :value="localState">
    </label>
    <div v-if="toggleState" class="bg-red-400 text-white w-64 text-center rounded-sm">Toggled Div 🥳</div>
    <div v-else class="bg-green-400 text-white w-64 text-center rounded-sm">Untoggled Div 😐</div>
    <button @click="setToggleState" class="bg-white px-5 py-1 rounded-md shadow-md outline outline-2 outline-red-300">{{ toggleState ? "On" : "Off" }}</button>
    <label>
      <span class="text-sm mr-1">Scale({{ scalingFactor }})</span>
      <input @input="scalingFactorChange" type="range" min="1" max="10" step="0.1" :value="scalingFactor">
    </label>
    <div class="flex">
      <div :style="fontSize(index)" :key="'__'+index" v-for="(emoji, index) in listOfEmojis">
        {{ emoji }}
      </div>
    </div>
    <div>
      <div class="text-lg font-semibold text-emerald-800">{{ appName }}</div>
      <input class="rounded-sm" type="text" v-model="appName">
    </div>
  </div>
</template>