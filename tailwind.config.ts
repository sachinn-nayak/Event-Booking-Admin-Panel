import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7ee',
          100: '#fdedd6',
          200: '#fad7ac',
          300: '#f6ba77',
          400: '#f19340',
          500: '#ee7621',
          600: '#df5b12',
          700: '#b94311',
          800: '#933616',
          900: '#772f15',
          950: '#401509',
        },
        accent: {
          50: '#f4f7fb',
          100: '#e9eff5',
          200: '#cedce9',
          300: '#a3bed7',
          400: '#729bc0',
          500: '#507fa9',
          600: '#3d658d',
          700: '#325273',
          800: '#2d4660',
          900: '#293c51',
          950: '#1b2736',
        },
      },
      fontFamily: {
        sans: ['var(--font-outfit)', 'system-ui', 'sans-serif'],
        display: ['var(--font-space-grotesk)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

