import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// в сборке для GitHub Pages все пути от /my-12-weeks/, в разработке — от корня
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/my-12-weeks/' : '/',
  plugins: [react()],
}))
