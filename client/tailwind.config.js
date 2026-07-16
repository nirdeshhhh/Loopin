/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#8b5cf6',
        'primary-dark': '#7c3aed',
        'background-dark': '#0f172a',
        'surface-dark': '#1e293b',
        'text-dark': '#f8fafc',
        'background-light': '#f8fafc',
        'surface-light': '#ffffff',
        'text-light': '#0f172a',
      },
    },
  },
  plugins: [],
}
