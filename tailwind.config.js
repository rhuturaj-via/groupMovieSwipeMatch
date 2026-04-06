/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        velvet: {
          50: '#fff4f1',
          100: '#ffe6df',
          200: '#ffc6b6',
          300: '#ff9b80',
          400: '#ff6e4c',
          500: '#f24c23',
          600: '#cf3415',
          700: '#ab2712',
          800: '#731b12',
          900: '#43100d',
        },
        noir: {
          50: '#f5f4fb',
          100: '#e8e5f4',
          200: '#ccc6e2',
          300: '#aaa1ca',
          400: '#8478af',
          500: '#65598f',
          600: '#4f446f',
          700: '#383151',
          800: '#201d31',
          900: '#11111c',
        },
        gold: {
          50: '#fff8dd',
          100: '#fff1b4',
          200: '#ffe379',
          300: '#ffd54a',
          400: '#f4bc22',
          500: '#db9d10',
          600: '#b47a0f',
          700: '#8c590f',
          800: '#603910',
          900: '#3b2108',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        cinema: '0 20px 60px rgba(8, 8, 15, 0.35)',
        glow: '0 10px 30px rgba(242, 76, 35, 0.25)',
      },
      backgroundImage: {
        spotlight: 'radial-gradient(circle at top, rgba(255, 213, 74, 0.18), transparent 30%)',
      },
    },
  },
  plugins: [],
}
