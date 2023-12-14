import './style.css'
import { createApp } from 'vue'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import App from './App.vue'
import LoginVue from './components/todoAppComponents/Login.vue';
import TodoAppVue from './components/TodoApp.vue';

const routes: RouteRecordRaw[] = [
    { path: "/" , component: TodoAppVue },
    { path: "/login", component: LoginVue },
];

const router = createRouter({
    history: createWebHistory(),
    routes: routes
});

const app = createApp(App);

app.use(router);
app.mount('#app');
