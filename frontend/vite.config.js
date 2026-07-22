import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
// import react from '@vitejs/plugin-react' // u otro framework

export default defineConfig({
  plugins: [
    tailwindcss(),
    // react(),
  ],
})