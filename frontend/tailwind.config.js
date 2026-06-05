/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand greens — names match CSS variable conventions in design
        green: {
          DEFAULT: '#0f5132',
          dark:    '#0a3b24',
          mid:     '#166a40',
        },
        gold: {
          DEFAULT: '#f3a712',
          dark:    '#c98a0a',
        },
        // Semantic aliases used throughout components
        bg:      '#eef1ee',
        card:    '#ffffff',
        border:  '#dde3dd',
        text:    '#1a1a1a',
        muted:   '#6b7280',
        danger:  '#dc2626',
      },
      fontFamily: {
        en: ["'Noto Sans'",          'system-ui', 'sans-serif'],
        ur: ["'Noto Nastaliq Urdu'", 'serif'],
      },
      borderColor: {
        DEFAULT: '#dde3dd',
      },
    },
  },
  plugins: [],
};
