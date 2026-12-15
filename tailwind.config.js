/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F1F4F9',
        ink: '#1A2233',
        night: '#26335F',
        gold: { DEFAULT: '#F4B01F', deep: '#C98A00', soft: '#FFF4D6' },
        mint: { DEFAULT: '#1F8A6B', soft: '#E3F5EE' },
        rose: { soft: '#FDE9E7', deep: '#B4382D' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
