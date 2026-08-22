/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['var(--font-pixel)', 'monospace'],
        sans: ['var(--font-inter)', 'sans-serif'],
      },
      colors: {
        charcoal: '#111111',
        surface: '#1a1a1a',
        ivory: '#F3EFE7',
        parchment: '#E6DFD1',
        cream: '#D4CFC4',
        mint: '#34D399',
        'mint-dark': '#059669',
        pixel: {
          green: '#34D399',
          yellow: '#FBBF24',
          orange: '#F97316',
          red: '#EF4444',
          blue: '#60A5FA',
        },
        outline: '#2a2a2a',
      },
      boxShadow: {
        pixel: '3px 3px 0px #1a1a1a',
        'pixel-sm': '2px 2px 0px #1a1a1a',
        'pixel-lg': '4px 4px 0px #1a1a1a',
        'pixel-inset': 'inset 2px 2px 0px rgba(0,0,0,0.3)',
        'pixel-bevel': 'inset -1px -1px 0px rgba(0,0,0,0.3), inset 1px 1px 0px rgba(255,255,255,0.1)',
      },
      borderRadius: {
        pixel: '2px',
        'pixel-md': '4px',
        'pixel-lg': '8px',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.3s ease-out forwards',
        'blink': 'blink 1s step-end infinite',
        'float': 'float 6s ease-in-out infinite',
        'rain': 'rain 0.8s linear infinite',
        'flicker': 'flicker 4s ease-in-out infinite',
        'steam': 'steam 3s ease-out infinite',
      },
      keyframes: {
        fadeUp: {
          from: { transform: 'translateY(20px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { transform: 'translateY(8px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        rain: {
          from: { transform: 'translateY(-10px)', opacity: '0' },
          '50%': { opacity: '1' },
          to: { transform: 'translateY(100px)', opacity: '0' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
          '51%': { opacity: '1' },
        },
        steam: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0.6' },
          '50%': { opacity: '0.3' },
          '100%': { transform: 'translateY(-20px) scale(1.5)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
