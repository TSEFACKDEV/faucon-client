/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Identité Faucon : marine profond, papier minéral, cyan et or en
      // accents rares. Tokens alignés avec mobile/src/theme/colors.ts.
      colors: {
        primary: {
          50: '#EEF4F7', 100: '#D9E7EE', 200: '#B0CBD9', 300: '#7FA7BC',
          400: '#4E7F99', 500: '#2B5F7C', 600: '#174A66', 700: '#103A52',
          800: '#0B2A3C', 900: '#061A28',
          DEFAULT: '#174A66',
        },
        accent: {
          50: '#E9F6F7', 100: '#C9E8EB', 200: '#95D4DA', 300: '#5FBCC6',
          400: '#2C9BA8', 500: '#187D8B', 600: '#116370', 700: '#0C4C57',
          text: '#0C4C57',
          DEFAULT: '#187D8B',
        },
        gold: {
          50: '#FBF4E4', 100: '#F4E2BC', 200: '#E9C983', 300: '#DDAE48',
          400: '#C9921F', 500: '#AC7814', 600: '#8A5F0F', 700: '#6B490B',
          text: '#6B490B',
          DEFAULT: '#C9921F',
        },
        neutral: {
          0: '#F4F2EC', 50: '#ECE9E1', 100: '#DFDBD0', 200: '#CCC6B7',
          300: '#ADA593', 400: '#948D7C', 500: '#7D7667', 600: '#5E584B',
          700: '#403B32', 900: '#131C24',
        },
        success: { DEFAULT: '#1F8A5B', strong: '#14603F', tint: '#E3F3EA' },
        warning: { DEFAULT: '#C27A12', strong: '#8A530A', tint: '#FBF0DC' },
        danger:  { DEFAULT: '#B23A34', strong: '#8A2622', tint: '#F9E6E4' },
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'system-ui', 'sans-serif'],
        mono: ['IBMPlexMono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
