import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Leaflet + proj4 + React superan el límite por defecto de 500 kB.
    chunkSizeWarningLimit: 700,
  },
})
