/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: v('ink-950'), 900: v('ink-900'), 850: v('ink-850'),
          800: v('ink-800'), 700: v('ink-700'), 600: v('ink-600'),
        },
        gold: {
          DEFAULT: v('gold'), light: v('gold-light'), soft: v('gold-soft'),
          deep: v('gold-deep'), muted: v('gold-muted'),
        },
        cream: v('cream'),
        mist: v('mist'),
        white: v('white'),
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
