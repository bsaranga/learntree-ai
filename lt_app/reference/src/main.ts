import './style.css'
import { createApp } from 'vue'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import App from './App.vue'
import LoginVue from './components/AuthComponents/Login.vue';
import HomeVue from './components/Home.vue';
import { createPinia } from 'pinia';
import { useAuthStore } from './stores/authState';
import { getUserInfo } from './services/AuthService';
import StyleGuideVue from './pages/StyleGuide.vue';
import { useThemeStore } from './stores/themeStore';
import { toggleDarkMode } from './services/AppConfigurationService';
import NotFoundVue from './pages/NotFound.vue';
import 'v-network-graph/lib/style.css'

const routes: RouteRecordRaw[] = [
    { name: 'home', path: "/", children: [
        { name: '1', path: 'explore', component: HomeVue, meta: { title: 'Explore' } }, 
        { name: '2', path: 'lpath', component: HomeVue, meta: { title: 'Learning Path' } }, 
        { name: '3', path: 'mmap', component: HomeVue, meta: { title: 'Mind Map' } } ],
        redirect: '/explore'
    },
    { name: 'login', path: "/login", component: LoginVue },
    { name: 'style-guide', path: "/style-guide", component: StyleGuideVue },
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFoundVue }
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

const themeStore = useThemeStore();

if (themeStore.darkMode == true) {
    toggleDarkMode(true);
}

themeStore.$onAction(({name, args, onError}) => {

    if (name === 'setDarkMode') {
        args[0] ? toggleDarkMode(true) : toggleDarkMode(false);
    }

    onError(result => {
        console.error(result);
    })
})

router.beforeEach(async (to, from, next) => {
    const internalAuthState = useAuthStore();

    if (!internalAuthState.isAuthenticated) {
        const userInfo = await getUserInfo();
        
        if (userInfo != false)
            internalAuthState.setAuthenticationState(true);
        else if (to.fullPath != '/login') {
            return { name: 'login' }
        }

        if (to.fullPath == "/login") {
            if (internalAuthState.isAuthenticated) {
                return { name: 'home' }
            }
            return true;
        }
    }

    document.title = `LearnTree : ${(to.meta.title)}`
    next();
})

router.onError(async (error, result) => {
    console.error(error);
    console.log(result);
})