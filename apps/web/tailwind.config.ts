import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050d1a',
          900: '#0a1628',
          800: '#0f2044',
          700: '#1a3a6e',
          600: '#1e4d8c',
          500: '#2563a8',
          400: '#3b7cc8',
          300: '#6398d6',
          200: '#a0bfe8',
          100: '#e8f0fa',
          50:  '#f4f7fd',
        },
        gold: {
          300: '#fde68a',
          400: '#F5C842',
          500: '#e6b800',
          600: '#c9a000',
        },
        ocean: {
          400: '#38bdf8',
          500: '#0EA5E9',
        },
        sand: {
          50:  '#FDFAF4',
          100: '#F7F3EC',
          200: '#EFE5D0',
          300: '#E0CDB0',
          400: '#C8A87A',
        },
      },
      fontFamily: {
        display: ['var(--font-bebas)', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-gold': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.25s ease-out',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.34,1.56,0.64,1)',
        'float-up': 'floatUp 0.5s ease-out forwards',
        'spin-slow': 'spin 2s linear infinite',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        floatUp: {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(-50px)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}

export default config
