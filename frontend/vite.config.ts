import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const backend = `http://127.0.0.1:${process.env.SERVER_PORT || 8000}`
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    proxy: { "/api": backend, "/health": backend },
    host: true
  }
})
