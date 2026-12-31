/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'canvas': '#f2f4f3',
        'paper': '#ffffff',
        'paper-muted': '#e9eeec',
        'line': '#d7dfdc',
        'line-strong': '#b8c5c0',
        'ink': '#141918',
        'ink-secondary': '#45524e',
        'ink-muted': '#60706b',
        'racing': '#0f3d2e',
        'racing-hover': '#16523e',
        'racing-deep': '#0a291f',
        'racing-soft': '#e3eee9',
        'amber-signal': '#b96f00',
        'amber-soft': '#fef3dc',
        'danger': '#b91c1c',
        'danger-soft': '#fee2e2',
        'ok': '#15803d',
        'ok-soft': '#dcfce7',
        // Semantic aliases kept clean for utility consistency
        'surface': '#f2f4f3',
        'surface-lowest': '#e9eeec',
        'surface-container-low': '#f6f8f7',
        'surface-container': '#ffffff',
        'surface-container-high': '#e9eeec',
        'surface-container-highest': '#dce3e0',
        'surface-highest': '#dce3e0',
        'surface-bright': '#d7dfdc',
        'primary': '#0f3d2e',
        'secondary': '#45524e',
        'muted': '#60706b',
        'outline-variant': '#b8c5c0',
      },
      fontFamily: {
        heading: ['Archivo', 'system-ui', 'sans-serif'],
        body: ['Public Sans', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'sheet': '0 1px 2px rgba(20, 25, 24, 0.04), 0 8px 24px -12px rgba(15, 61, 46, 0.12)',
        'lift': '0 12px 32px -12px rgba(15, 61, 46, 0.18)',
      },
    },
  },
  plugins: [],
};
