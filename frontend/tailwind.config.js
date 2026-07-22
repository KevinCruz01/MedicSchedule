/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Agregamos los colores que definiste en la base de datos para la UI
        emerald: '#10b981',
        slate: '#64748b',
      }
    },
  },
  plugins: [],
}