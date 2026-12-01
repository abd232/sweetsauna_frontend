import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The ASP.NET backend (backend/Properties/launchSettings.json).
const BACKEND_URL = 'https://localhost:5001'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Forward API calls and product images to the backend during development.
    // The browser only ever talks to the Vite server, so CORS is not involved.
    proxy: {
      '/api': { target: BACKEND_URL, changeOrigin: true, secure: false },
      '/media': { target: BACKEND_URL, changeOrigin: true, secure: false },
    },
  },
})
