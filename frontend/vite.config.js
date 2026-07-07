import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/owid': {
        target: 'https://ourworldindata.org',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/owid/, ''),
      }
    }
  }
})