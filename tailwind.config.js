/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme')

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    fontFamily: {
      sans: ['DM Sans', ...defaultTheme.fontFamily.sans],
      display: ['Playfair Display', 'serif'],
    },
    extend: {},
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        sage: {
          "primary": "#5F8D78",
          "primary-content": "#ffffff",
          "secondary": "#E76F51",
          "secondary-content": "#ffffff",
          "accent": "#264653",
          "neutral": "#2D3748",
          "base-100": "#FFFFFF",
          "base-200": "#F3F4F6",
          "base-300": "#E5E7EB",
          
          "--rounded-box": "1.5rem",
          "--rounded-btn": "0.75rem",
        },
      },
      {
        dark: {
          "primary": "#81b29a",
          "primary-content": "#1d232a",
          "secondary": "#f2cc8f",
          "secondary-content": "#1d232a",
          "accent": "#e07a5f",
          "neutral": "#f4f1de",
          "base-100": "#1d232a",
          "base-200": "#15191e",
          "base-300": "#0f1216",
          
          "--rounded-box": "1.5rem",
          "--rounded-btn": "0.75rem",
        },
      },
    ],
  },
}
