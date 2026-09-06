/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          pink: '#FFD6E0',
          purple: '#E8DFF5',
          blue: '#D6E2E9',
          mint: '#C9E4DE',
          yellow: '#FFF1C5',
          orange: '#FFE5D9',
          cream: '#FFF9F0'
        },
        bloom: {
          green: '#4CAF50',
          darkGreen: '#2E7D32',
          pink: '#FF5252',
          yellow: '#FFC107',
          sky: '#03A9F4',
          purple: '#9C27B0'
        }
      },
      fontFamily: {
        sans: ['Fredoka', 'Quicksand', 'Outfit', 'sans-serif'],
        comic: ['"Fredoka"', 'cursive']
      },
      animation: {
        'bounce-slow': 'bounce 3s infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s infinite',
        'spin-slow': 'spin 12s linear infinite',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'swing': 'swing 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-18px) rotate(4deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.03)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-5deg)' },
          '50%': { transform: 'rotate(5deg)' },
        },
        swing: {
          '0%, 100%': { transform: 'rotate(-10deg)' },
          '50%': { transform: 'rotate(10deg)' },
        }
      }
    },
  },
  plugins: [],
}
