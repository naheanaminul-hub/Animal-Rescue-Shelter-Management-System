/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        cream: {
          50: '#FFFDF9',
          100: '#FBF6EE',
          200: '#F4ECDF',
          300: '#E8DAC6',
        },
        cocoa: {
          600: '#7A5C43',
          700: '#6B4C35',
          800: '#5C3A21',
          900: '#4A2C16',
        },
        primary: {
          50: '#FDF6EE',
          100: '#FAEAD6',
          200: '#F3D2AA',
          500: '#D97724',
          600: '#C86A1A',
          700: '#AE5810',
          800: '#8F460B',
        },
      },
    },
  },
  plugins: [],
};
