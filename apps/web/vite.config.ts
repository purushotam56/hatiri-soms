import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  define: {
    // Fallback used when VITE_API_BASE_URL is not set at build time
    // Set VITE_API_BASE_URL=https://api.hatirisoms.com in your .env.production
  },
  server: {
    allowedHosts: ['hatirisoms.com', 'www.hatirisoms.com', 'admin.hatirisoms.com', 'api.hatirisoms.com'],
  },
})
