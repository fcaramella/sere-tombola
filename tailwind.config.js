/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Figtree"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        cream: '#F8F3EA',
        surface: '#FFFDF9',
        crimson: {
          600: '#A62348',
          700: '#9B1C3D',
          800: '#7F1D3A',
          900: '#5C1329',
          950: '#3D0B1A',
        },
        gold: {
          200: '#F9E4A6',
          300: '#F5CE6B',
          400: '#EAB308',
          500: '#C88A1E',
          600: '#9A6712',
        },
        pine: {
          600: '#21604D',
          700: '#1B4D3E',
          800: '#133A2E',
          900: '#0C261E',
        },
        ink: {
          DEFAULT: '#241C18',
          muted: '#6E5E53',
        },
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.68) rotate(-5deg)', opacity: '0' },
          '70%': { transform: 'scale(1.06) rotate(1.5deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        'wheel-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'pop-in': 'pop-in 0.38s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'wheel-spin': 'wheel-spin 0.9s linear infinite',
      },
    },
  },
  plugins: [],
};
