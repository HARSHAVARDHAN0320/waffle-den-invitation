/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui'],
        hand: ['"Caveat"', '"Segoe Print"', 'cursive'],
      },
      colors: {
        blush: '#f8bbc8',
        roseglass: '#fff1f4',
        cream: '#fff7e9',
        cocoa: '#553736',
        berry: '#9c465b',
        champagne: '#f9dec0',
      },
      boxShadow: {
        glow: '0 24px 80px rgba(248, 139, 165, 0.34)',
        glass: '0 20px 70px rgba(148, 77, 91, 0.18)',
      },
    },
  },
  plugins: [],
};
