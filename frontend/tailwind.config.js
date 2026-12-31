/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'surface-lowest': '#070b12',
        'surface-container-lowest': '#090e17',
        'surface': '#0b1019',
        'surface-container-low': '#101724',
        'surface-container': '#151d2e',
        'surface-container-high': '#1c263b',
        'surface-container-highest': '#25324d',
        'surface-highest': '#25324d',
        'surface-bright': '#2d3c5c',
        'primary': '#60b6f5',
        'primary-strong': '#2b85d9',
        'primary-container': '#1d4ed8',
        'ink': '#f1f5f9',
        'secondary': '#a3b3c9',
        'muted': '#7c8fa8',
        'outline-variant': '#6e84a3',
      },
      fontFamily: {
        heading: ['Space Grotesk', 'system-ui', 'sans-serif'],
        body: ['Manrope', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'panel': '0 16px 40px rgba(0, 0, 0, 0.35)',
        'soft': '0 8px 24px rgba(0, 0, 0, 0.25)',
      },
    },
  },
  plugins: [],
};
