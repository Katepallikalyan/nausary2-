/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          deep: '#0B1D14',
          rich: '#132B1E',
          moss: '#1A3526',
          sage: '#3E5C49',
        },
        ivory: {
          DEFAULT: '#F7F4EC',
          soft: '#FBF9F4',
        },
        beige: {
          warm: '#EAE2D3',
          stone: '#DDD2BE',
        },
        gold: {
          champagne: '#C49E5B',
          bright: '#D8B779',
          deep: '#967438',
        },
        ink: {
          dark: '#14241B',
          muted: '#4B5C51',
          light: '#E6E2D8',
          mist: '#B5C2B8',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        botanical: '0.16em',
      },
    },
  },
  plugins: [],
};
