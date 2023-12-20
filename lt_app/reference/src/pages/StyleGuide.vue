<script lang="ts">
import type { Component } from 'vue';
import CustomButton from '../components/UtilityComponents/CustomButton.vue';

const StyleGuideComponent: Component = {
    components: {
      CustomButton,
    },
    name: "StyleGuide",
    data() {
      return {
        count: 0
      }
    },
    methods: {
        increment() {
            this.count++;
        }
    },
    mounted() {
        this.increment();
    },
}
export default StyleGuideComponent;
</script>
<template src="./StyleGuide.html"></template>