/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          500: '#4f46e5',
          600: '#4338ca',
          700: '#3730a3',
          900: '#1e1b4b',
        },
        lost: {
          500: '#ef4444',
          600: '#dc2626',
        },
        found: {
          500: '#10b981',
          600: '#059669',
        },
        bgMain: 'var(--bg-main)',
        bgCard: 'var(--bg-card)',
        bgCardSolid: 'var(--bg-card-solid)',
        bgNav: 'var(--bg-nav)',
        textMain: 'var(--text-main)',
        textMuted: 'var(--text-muted)',
        borderMain: 'var(--border-main)',
        inputBg: 'var(--input-bg)',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
