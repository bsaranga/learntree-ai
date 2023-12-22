import { defineStore } from "pinia";

export const useThemeStore = defineStore('themeStore', {
    state: () => {
        return {
            darkMode: false
        }
    },
    actions: {
        setDarkMode(state: boolean) {
            this.darkMode = state;
        }
    },
})