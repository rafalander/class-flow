import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: true,
    port: 5173,
    watch: {
      // Bind mounts do Docker Desktop no Windows não propagam eventos de
      // filesystem de forma confiável para o container; sem polling, o Vite
      // não percebe alterações nos arquivos e serve o módulo antigo via HMR.
      usePolling: true,
      interval: 300,
    },
  },
})
