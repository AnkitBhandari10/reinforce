import { defineConfig } from 'vitest/config'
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
  test: {
    // Gives tests a simulated browser page, because Node does not have one.
    environment: 'jsdom',
  },
})
