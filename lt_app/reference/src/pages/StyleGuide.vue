<script setup lang="ts">
import { Button } from 'ant-design-vue'

</script>

<template>
  <div class="bg-white shadow-md mx-4 h-screen mb-4 rounded-md">
    <LtToggleBtn/>
    <div class="px-6 py-4">
        <p class="font-learntree font-medium text-2xl">Buttons</p>
        <div class="mt-2 flex flex-col gap-2">
          <Button :type="'primary'">hello</Button>
        </div>
    </div>
  </div>
</template>