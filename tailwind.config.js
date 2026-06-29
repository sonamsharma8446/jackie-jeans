/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Georgia', 'Times New Roman', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ivory: {
          50: '#FDFCF8',
          100: '#FAF8F2',
          200: '#F5F1E8',
          300: '#EDE7D9',
        },
        stone: {
          850: '#1C1917',
          950: '#0C0A09',
        },
        blush: {
          100: '#F9EFE9',
          200: '#F2DDD2',
          300: '#E8C9B8',
          400: '#D4A898',
          500: '#C08070',
        },
        denim: {
          100: '#E8EDF5',
          200: '#C5D0E8',
          300: '#8FA5CC',
          400: '#5C7AB0',
          500: '#3A5A8C',
          600: '#2B4570',
          700: '#1E3055',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-gentle': 'bounce 2s infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'wave': 'wave 1.5s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.5)' },
          '50%': { transform: 'scaleY(1.5)' },
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
