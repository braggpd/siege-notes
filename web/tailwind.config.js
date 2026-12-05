/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // A notebook serif for titles. System fonts only, so the site
        // does not download a typeface or copy an official look.
        display: ['Georgia', 'Iowan Old Style', 'Palatino Linotype', 'Palatino', 'serif'],
        sans: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        // Ink and brass on purpose: readable beside a game, and not the
        // red/gold look of the official site.
        ink: {
          950: '#10141c',
          900: '#1a2030',
          800: '#31384a',
        },
        paper: {
          50: '#f3efe4',
          300: '#d9d0c0',
        },
        brass: {
          300: '#f0d7a2',
          500: '#d2b072',
        },
      },
    },
  },
  plugins: [],
}
