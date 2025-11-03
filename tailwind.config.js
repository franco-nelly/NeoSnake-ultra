/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neo-dark': '#0f0c29',
        'neo-mid': '#302b63',
        'neo-light': '#24243e',
      },
    },
  },
  plugins: [],
}
