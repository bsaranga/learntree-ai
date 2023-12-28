import type Claim from "@/models/Claim";
import { defineStore } from "pinia";

export const useAuthStore = defineStore('authStore', {
    state: () => {
        return {
            claims: [] as Claim[],
            isAuthenticated: false
        }
    },
    actions: {
        setAuthenticationState(state: boolean) {
            this.isAuthenticated = state;
        },
        addClaim(claim: Claim) {
            this.claims.push(claim);
        }
    },
})