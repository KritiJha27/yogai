/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          900: '#0a0a13',
          800: '#12121e',
          700: '#1a1a2b',
          600: '#23233a'
        },
        accent: {
          DEFAULT: '#7c3aed',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9'
        },
        sage: {
          DEFAULT: '#a3e635',
          400: '#bef264',
          600: '#65a30d'
        },
        coral: {
          DEFAULT: '#fb7185',
          400: '#fda4af'
        },
        skyaccent: {
          DEFAULT: '#38bdf8',
          400: '#7dd3fc'
        },
        gold: {
          DEFAULT: '#fbbf24',
          400: '#fcd34d'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Sora"', 'Inter', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        '4xl': '2rem'
      },
      boxShadow: {
        glow: '0 0 40px rgba(124, 58, 237, 0.35)',
        'glow-sage': '0 0 40px rgba(163, 230, 53, 0.3)'
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite'
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        }
      }
    }
  },
  plugins: []
}
