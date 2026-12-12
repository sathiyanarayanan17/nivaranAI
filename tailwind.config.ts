import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f3f0ff',
          100: '#e9e3ff',
          200: '#d4caff',
          300: '#b49dff',
          400: '#9b6eff',
          500: '#8b3dff',
          600: '#7916f5',
          700: '#6710d4',
          800: '#5610ac',
          900: '#470e8d',
          950: '#2d0660',
        },
        electric: {
          50:  '#ecfffe',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
        },
        saffron: {
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        neon: {
          green:  '#39ff14',
          pink:   '#ff2d78',
          cyan:   '#00f5ff',
          yellow: '#ffe600',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body:    ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'gradient-brand':   'linear-gradient(135deg, #2d0660 0%, #7916f5 50%, #06b6d4 100%)',
        'gradient-hero':    'linear-gradient(135deg, #0f0a1e 0%, #1e0a3c 45%, #0a1a2e 100%)',
        'gradient-card':    'linear-gradient(145deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)',
        'gradient-saffron': 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
        'gradient-cyan':    'linear-gradient(135deg, #06b6d4 0%, #8b3dff 100%)',
      },
      boxShadow: {
        'glow-brand':   '0 0 40px rgba(139,61,255,0.45)',
        'glow-cyan':    '0 0 40px rgba(6,182,212,0.45)',
        'glow-saffron': '0 0 40px rgba(245,158,11,0.45)',
        'card':         '0 4px 24px rgba(0,0,0,0.08)',
        'card-hover':   '0 16px 48px rgba(0,0,0,0.16)',
      },
      animation: {
        'float':      'float 6s ease-in-out infinite',
        'glow':       'glowPulse 2.5s ease-in-out infinite',
        'slide-up':   'slideUp 0.5s cubic-bezier(0.16,1,0.3,1)',
        'fade-in':    'fadeIn 0.4s ease-out',
        'shimmer':    'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%':     { transform: 'translateY(-14px)' },
        },
        glowPulse: {
          '0%,100%': { opacity: '1' },
          '50%':     { opacity: '0.55' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(18px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
}

export default config
