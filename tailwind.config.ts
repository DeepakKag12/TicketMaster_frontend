import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['selector', ':root:has(> head > meta[name="color-scheme"][content="dark"])'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: {
        '2xl': '1280px',
      },
    },
    extend: {
      colors: {
        background: 'var(--bg-canvas)',
        foreground: 'var(--text-primary)',
        surface: 'var(--bg-surface)',
        'surface-muted': 'var(--bg-surface-muted)',
        navy: 'var(--bg-header)',
        border: 'var(--border-subtle)',
        primary: {
          DEFAULT: 'var(--accent-primary)',
          hover: 'var(--accent-primary-hover)',
          foreground: 'var(--accent-primary-fg)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          foreground: '#ffffff',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          foreground: '#111827',
        },
        danger: {
          DEFAULT: 'var(--color-danger)',
          foreground: '#ffffff',
        },
        muted: {
          DEFAULT: 'var(--bg-surface-muted)',
          foreground: 'var(--text-muted)',
        },
      },
      borderRadius: {
        card: '14px',
        lg: '12px',
        md: '10px',
        sm: '8px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
        elevated: '0 10px 25px -5px rgba(15, 23, 42, 0.10), 0 8px 10px -6px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
