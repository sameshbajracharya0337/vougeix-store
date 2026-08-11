import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // VOGUE.IX design tokens
        ink: {
          DEFAULT: '#0f0f0f',
          soft: '#1a1a1a',
          muted: '#2d2d2d',
        },
        paper: {
          DEFAULT: '#fafaf8',
          warm: '#f5f3ef',
          pure: '#ffffff',
        },
        sand: {
          DEFAULT: '#c9b49a',
          light: '#e0d4c4',
          dark: '#a8916e',
        },
        mist: {
          DEFAULT: '#e8e4de',
          dark: '#d4cec7',
        },
        ash: {
          DEFAULT: '#6b6560',
          light: '#9a948f',
        },
        success: {
          DEFAULT: '#2d7a4f',
          bg: '#edf7f1',
        },
        warning: {
          DEFAULT: '#b85c00',
          bg: '#fff4e5',
        },
        danger: {
          DEFAULT: '#c0392b',
          bg: '#fdf2f1',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1.1' }],
        '6xl': ['3.75rem', { lineHeight: '1.05' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
      },
      spacing: {
        '4.5': '1.125rem',
        '13': '3.25rem',
        '15': '3.75rem',
        '18': '4.5rem',
        '22': '5.5rem',
        '26': '6.5rem',
        '30': '7.5rem',
      },
      letterSpacing: {
        widest: '0.25em',
        'ultra-wide': '0.35em',
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },
      aspectRatio: {
        'product': '3 / 4',
        'hero': '16 / 7',
      },
      transitionTimingFunction: {
        'in-expo': 'cubic-bezier(0.95, 0.05, 0.795, 0.035)',
        'out-expo': 'cubic-bezier(0.19, 1, 0.22, 1)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { transform: 'translateY(12px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-up': 'slide-up 0.4s ease-out',
        'slide-in-right': 'slide-in-right 0.35s cubic-bezier(0.19, 1, 0.22, 1)',
        'shimmer': 'shimmer 1.8s linear infinite',
      },
      boxShadow: {
        'product': '0 4px 24px rgba(0,0,0,0.08)',
        'product-hover': '0 8px 40px rgba(0,0,0,0.14)',
        'panel': '0 2px 12px rgba(0,0,0,0.06)',
        'drawer': '-8px 0 40px rgba(0,0,0,0.12)',
        'modal': '0 20px 60px rgba(0,0,0,0.18)',
      },
    },
  },
  plugins: [],
} satisfies Config
