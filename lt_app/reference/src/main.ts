import './style.css'
import { createApp } from 'vue'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import App from './App.vue'
import LoginVue from './components/todoAppComponents/Login.vue';
import TodoAppVue from './components/TodoApp.vue';
import { createPinia } from 'pinia';
import { useAuthStore } from './stores/authState';
import { getUserInfo } from './services/AuthService';

const routes: RouteRecordRaw[] = [
    { name: 'home', path: "/" , component: TodoAppVue },
    { name: 'login', path: "/login", component: LoginVue },
];

const router = createRouter({
    history: createWebHistory(),
    routes: routes
});

const pinia = createPinia();

const app = createApp(App);

app.use(router);

app.use(pinia);

app.mount('#app');

router.beforeEach(async (to, from) => {

    const internalAuthState = useAuthStore();
    
    console.log(to);
    console.log(from);
    console.log(internalAuthState.isAuthenticated)

    if (to.fullPath != '/login' && !internalAuthState.isAuthenticated) {
        const userInfo = await getUserInfo();
        
        if (userInfo != false)
            internalAuthState.setAuthenticationState(true);
        else return { name: 'login' }
    }

    if (to.fullPath == "/login") {
        const userInfo = await getUserInfo();
        
        if (userInfo != false) {
          return { name: 'home' }
        }

        return true;
    }
})