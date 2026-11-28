/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parkbnb: {
          navy: '#101B2D',
          navyLight: '#1B2C47',
          navyDark: '#0A121F',
          emerald: '#1DAA75',
          emeraldDark: '#15875C',
          emeraldLight: '#E8F7F1',
          cloud: '#F5F7FA',
          card: '#FFFFFF',
          slate: '#334155',
          muted: '#64748B',
          border: '#E2E8F0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 10px rgba(16, 27, 45, 0.06)',
        'card-hover': '0 10px 25px rgba(16, 27, 45, 0.12)',
        'elevated': '0 20px 35px -5px rgba(16, 27, 45, 0.15)',
      }
    },
  },
  plugins: [],
}
