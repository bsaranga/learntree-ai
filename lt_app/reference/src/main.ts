import './style.css'
import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App);

app.mount('#app');

// Error handling
/* app.config.errorHandler = (err) => {
    console.error(err)
} */
