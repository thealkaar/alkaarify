import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pure: {
          white: '#ffffff',
          canvas: '#f8fafc',
          subtle: '#f1f5f9',
          border: '#e2e8f0',
          hover: '#f4f4f5',
        },
        noir: {
          950: '#000000',
          900: '#09090b',
          850: '#121215',
          800: '#18181b',
          700: '#27272a',
          600: '#3f3f46',
          500: '#52525b',
          400: '#71717a',
          300: '#a1a1aa',
          200: '#e4e4e7',
          100: '#f4f4f5',
          50: '#fafafa',
        },
        crimson: {
          950: '#3f040d',
          900: '#66000c',
          850: '#800010',
          800: '#990011',
          700: '#b30014',
          600: '#cc0017',
          500: '#e6001a',
          400: '#f43f5e',
          300: '#fda4af',
          200: '#fecdd3',
          100: '#ffe4e6',
          50: '#fff1f2',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Syne', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['Space Grotesk', 'monospace'],
      },
      boxShadow: {
        'premium-card': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.02)',
        'premium-hover': '0 20px 40px -8px rgba(153, 0, 17, 0.12), 0 8px 16px -4px rgba(0, 0, 0, 0.04)',
        'player-floating': '0 20px 50px -10px rgba(0, 0, 0, 0.12), 0 0 25px rgba(153, 0, 17, 0.06), 0 1px 3px rgba(0, 0, 0, 0.05)',
        'crimson-glow': '0 0 25px -2px rgba(153, 0, 17, 0.45)',
        'crimson-button': '0 6px 20px -3px rgba(153, 0, 17, 0.4), 0 2px 6px -1px rgba(0, 0, 0, 0.15)',
        'noir-button': '0 6px 20px -3px rgba(0, 0, 0, 0.35), 0 2px 6px -1px rgba(0, 0, 0, 0.1)',
        'soft-glow': '0 0 30px rgba(153, 0, 17, 0.08)',
      },
      animation: {
        'spin-slow': 'spin 14s linear infinite',
        'spin-disc': 'spin 5s linear infinite',
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'equalizer-1': 'equalize 1.1s ease-in-out infinite',
        'equalizer-2': 'equalize 0.8s ease-in-out infinite 0.2s',
        'equalizer-3': 'equalize 1.3s ease-in-out infinite 0.4s',
        'equalizer-4': 'equalize 0.95s ease-in-out infinite 0.1s',
        'equalizer-5': 'equalize 1.25s ease-in-out infinite 0.3s',
        'wave-float': 'waveFloat 6s ease-in-out infinite alternate',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        equalize: {
          '0%, 100%': { height: '18%' },
          '50%': { height: '100%' },
        },
        waveFloat: {
          '0%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-6px) rotate(1deg)' },
          '100%': { transform: 'translateY(4px) rotate(-1deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
    },
  },
  plugins: [],
}

export default config