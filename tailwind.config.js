/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        garden: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        surface: {
          50: '#f8faf8',
          100: '#f1f5f1',
          200: '#e2e9e2',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 83, 45, 0.04), 0 6px 20px -6px rgba(20, 83, 45, 0.07)',
        'card-hover': '0 4px 12px rgba(20, 83, 45, 0.06), 0 12px 28px -8px rgba(20, 83, 45, 0.11)',
        nav: '0 -4px 24px -4px rgba(15, 23, 42, 0.08)',
      },
      keyframes: {
        'water-flow': {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        'bubble-rise': {
          '0%': { transform: 'translateY(0) scale(0.8)', opacity: '0.75' },
          '100%': { transform: 'translateY(-18px) scale(1.1)', opacity: '0' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'water-flow': 'water-flow 2s linear infinite',
        'bubble-rise': 'bubble-rise 1.8s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.3s ease-out',
      },
    },
  },
  plugins: [],
};
