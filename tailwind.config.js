/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#080808',
          900: '#0d0d0d',
          850: '#111111',
          800: '#161616',
          700: '#1d1d1d',
          600: '#262626',
        },
        gold: {
          DEFAULT: '#D6B56D',
          light: '#E8D6A3',
          soft: '#BFA46A',
          deep: '#8f7440',
          muted: '#6e5a34',
        },
        cream: '#F5F1E8',
        mist: '#A5A5A5',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 40px -8px rgba(214,181,109,0.35)',
        card: '0 20px 60px -20px rgba(0,0,0,0.8)',
      },
    },
  },
  plugins: [],
}
