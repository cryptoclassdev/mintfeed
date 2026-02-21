/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        mint: '#00F5A0',
        'sol-purple': '#7B61FF',
        'feed-bg': '#0A0A0A',
        'feed-card': '#1A1A2E',
      },
    },
  },
  plugins: [],
};
