/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'canvas': 'rgb(var(--canvas) / <alpha-value>)',
        'paper': 'rgb(var(--paper) / <alpha-value>)',
        'paper-muted': 'rgb(var(--paper-muted) / <alpha-value>)',
        'line': 'rgb(var(--line) / <alpha-value>)',
        'line-strong': 'rgb(var(--line-strong) / <alpha-value>)',
        'ink': 'rgb(var(--ink) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--ink-secondary) / <alpha-value>)',
        'ink-muted': 'rgb(var(--ink-muted) / <alpha-value>)',
        'racing': 'rgb(var(--racing) / <alpha-value>)',
        'racing-hover': 'rgb(var(--racing-hover) / <alpha-value>)',
        'racing-deep': 'rgb(var(--racing-deep) / <alpha-value>)',
        'racing-soft': 'rgb(var(--racing-soft) / <alpha-value>)',
        'amber-signal': 'rgb(var(--amber-signal) / <alpha-value>)',
        'amber-soft': 'rgb(var(--amber-soft) / <alpha-value>)',
        'danger': 'rgb(var(--danger) / <alpha-value>)',
        'danger-soft': 'rgb(var(--danger-soft) / <alpha-value>)',
        'ok': 'rgb(var(--ok) / <alpha-value>)',
        'ok-soft': 'rgb(var(--ok-soft) / <alpha-value>)',
        // Semantic aliases
        'surface': 'rgb(var(--canvas) / <alpha-value>)',
        'surface-lowest': 'rgb(var(--paper-muted) / <alpha-value>)',
        'surface-container-low': 'rgb(var(--canvas) / <alpha-value>)',
        'surface-container': 'rgb(var(--paper) / <alpha-value>)',
        'surface-container-high': 'rgb(var(--paper-muted) / <alpha-value>)',
        'surface-container-highest': 'rgb(var(--line) / <alpha-value>)',
        'surface-highest': 'rgb(var(--line) / <alpha-value>)',
        'surface-bright': 'rgb(var(--line-strong) / <alpha-value>)',
        'primary': 'rgb(var(--racing) / <alpha-value>)',
        'secondary': 'rgb(var(--ink-secondary) / <alpha-value>)',
        'muted': 'rgb(var(--ink-muted) / <alpha-value>)',
        'outline-variant': 'rgb(var(--line-strong) / <alpha-value>)',
      },
      fontFamily: {
        heading: ['Archivo', 'system-ui', 'sans-serif'],
        body: ['Public Sans', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'sheet': 'var(--shadow-sheet)',
        'lift': 'var(--shadow-lift)',
      },
    },
  },
  plugins: [],
};
