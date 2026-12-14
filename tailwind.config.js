/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#F5F1FF',
          100: '#EDE6FF',
          200: '#DDD0FF',
          300: '#C4ACFF',
          400: '#A67CFF',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
        },
        ink: {
          900: '#101828',
          800: '#1D2939',
          700: '#344054',
          600: '#475467',
          500: '#667085',
          400: '#98A2B3',
          300: '#D0D5DD',
          200: '#EAECF0',
          100: '#F2F4F7',
          50: '#F9FAFB',
        },
        canvas: '#F7F5FB',
        success: {
          50: '#ECFDF3',
          500: '#12B76A',
          600: '#039855',
        },
        danger: {
          50: '#FEF3F2',
          500: '#F04438',
          600: '#D92D20',
        },
        warning: {
          50: '#FFFAEB',
          500: '#F79009',
          600: '#DC6803',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px -12px rgba(76, 29, 149, 0.12)',
        pop: '0 12px 32px -8px rgba(16, 24, 40, 0.18)',
        lift: '0 10px 30px -12px rgba(109, 40, 217, 0.35)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out',
        slideUp: 'slideUp 0.25s ease-out',
        slideInRight: 'slideInRight 0.25s ease-out',
        pop: 'pop 0.18s ease-out',
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
};
