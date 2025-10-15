import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import path from 'path'
import fs from 'fs'
import { homedir } from 'os'

const certDir = path.join(homedir(), 'aspnetcore_dev_cert')

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tanstackRouter(),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    https: {
      key: fs.readFileSync(path.join(certDir, 'aspnetcore-dev.key')),
      cert: fs.readFileSync(path.join(certDir, 'aspnetcore-dev.crt')),
    },
    port: 3000,
    strictPort: true,
  }
})
