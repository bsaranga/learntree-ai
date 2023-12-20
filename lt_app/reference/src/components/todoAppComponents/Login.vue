<script setup lang="ts">
import { login } from '@/services/AuthService';
import { ref, type Ref } from '@vue/reactivity';
import Button from '../UtilityComponents/CustomButton.vue'
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authState';

const router = useRouter();
const authState = useAuthStore();
const email: Ref<string|null> = ref(null);
const password: Ref<string|null> = ref(null);

function handleLogin() {
    if (email.value != null && password.value != null) {
        login(email.value, password.value).then(res => {
            if (res.status == 200) {
                console.log("Logged in...");
                authState.setAuthenticationState(true);
                router.push("/")
            }
        })

        resetForm();
    } else throw new Error("Empty credentials");
}

function resetForm() {
    email.value = '';
    password.value = '';
}

function pwKeyUp($event: KeyboardEvent) {
    if ($event.isTrusted && $event.code === 'Enter') {
        handleLogin();
    }
}

</script>

<template>
    <div class="flex flex-col gap-2 justify-center self-center h-screen">
        <div>
            <img src="../../assets/logo.png" class="h-20">
        </div>
        <input v-model="email" class="w-[18rem] p-1 rounded-sm outline-1 outline-blue-500" type="text" placeholder="Email">
        <input v-model="password" @keyup="pwKeyUp($event)" class="w-[18rem] p-1 rounded-sm outline-1 outline-blue-500" type="password" placeholder="Password">
        <div class="flex gap-2">
            <Button size="small" class="mt-2 w-40" @click="handleLogin()">Login</Button>
            <label for="remember-me">
                <input name="remember-me" type="checkbox">
                <span class="ml-1 text-sm">Remember me</span>
            </label>
        </div>
    </div>
</template>