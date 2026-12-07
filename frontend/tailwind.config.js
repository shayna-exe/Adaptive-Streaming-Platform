/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Barlow Semi Condensed"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"SF Mono"', 'Consolas', 'monospace'],
      },
      colors: {
        // Graphite: slightly warm neutral greys, replacing the default blue-tinted gray.
        gray: {
          50: '#f1f2f1', 100: '#e3e5e3', 200: '#c9ccc9', 300: '#aeb2af', 400: '#8b908c',
          500: '#6a6f6b', 600: '#4c504d', 700: '#363a37', 800: '#272a28', 900: '#1d1f1e', 950: '#141615',
        },
        // The one accent: indicator-lamp green.
        green: {
          300: '#9be3a8', 400: '#6fd483', 500: '#43bf63', 600: '#2f9e4f',
          700: '#25793e', 800: '#1e5a31', 900: '#17402a',
        },
        // Cool brushed metal, for secondary highlights.
        steel: { 300: '#c4ccd2', 400: '#a3afb8', 500: '#84919b', 600: '#66727c', 700: '#4d575f' },
        // Warm brass, for warnings and secondary data.
        brass: { 300: '#ecd49b', 400: '#e0b95e', 500: '#c99a3a', 600: '#a67c28', 700: '#7f5f1f' },
      },
    },
  },
  plugins: [],
}
