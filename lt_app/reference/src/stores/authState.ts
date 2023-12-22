import { defineStore } from "pinia";

export const useAuthStore = defineStore('authStore', {
    state: () => {
        return {
            isAuthenticated: false
        }
    },
    actions: {
        setAuthenticationState(state: boolean) {
            this.isAuthenticated = state;
        }
    },
})