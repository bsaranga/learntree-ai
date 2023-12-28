<script setup lang="ts">
import Avatar from '@/components/Avatar.vue';
import { useAuthStore } from '@/stores/authState';

const authState = useAuthStore();
</script>

<template>
    <div class="flex justify-between px-6 max-h-fit w-screen bg-white py-1 shadow-md">
        <div class="flex">
            <img class="h-10 self-center" src="../assets/favicons/android-chrome-512x512.png">
            <div class="font-learntree font-medium text-[1.5rem] ml-1 text-[#ff5050] self-center">LearnTree</div>
        </div>
        <Avatar :full-name="'Buwaneka Saranga'" />
    </div>
</template>