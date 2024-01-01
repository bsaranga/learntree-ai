import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/id": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
        ws: true
      },
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
        ws: true
      },
      "/gpt": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
        ws: true
      },
    }
  }
})
