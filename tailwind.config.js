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
        obsidian: {
          950: '#08090C',
          900: '#0C0E14',
          800: '#12141A',
          700: '#1A1D24',
          600: '#252A34',
        },
        cyan: {
          glow: '#00F0FF',
        },
        violet: {
          glow: '#A855F7',
        },
        amber: {
          glow: '#F59E0B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 25px rgba(0, 240, 255, 0.35)',
        'glow-purple': '0 0 25px rgba(168, 85, 247, 0.35)',
        'glow-amber': '0 0 30px rgba(245, 158, 11, 0.4)',
      }
    },
  },
  plugins: [],
}
