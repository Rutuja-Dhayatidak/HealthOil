import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/admin/',
  plugins: [react(), tailwindcss()],
  server: {
    open: '/admin/login',
    proxy: {
      '/api': {
        target: 'http://localhost:5006',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5006',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:5006',
        ws: true,
        changeOrigin: true,
      },
    },
  }
})
