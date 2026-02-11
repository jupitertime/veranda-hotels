import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite' // css
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url';


const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()], // добавлено плагин tailwindcss
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },

  },
  cacheDir: '.vite-cache', // Используем альтернативную директорию для кэша
})
