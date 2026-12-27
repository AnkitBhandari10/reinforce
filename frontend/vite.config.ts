import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The browser only talks to Vite, which passes API calls on to Rails.
    // That keeps everything on one origin, so Rails needs no CORS settings.
    proxy: {
      '/users': 'http://localhost:3000',
    },
  },
})
