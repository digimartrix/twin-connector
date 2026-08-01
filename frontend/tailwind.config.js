/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Solid Flat Color System — NO GRADIENTS
        space: {
          bg: '#050A18',        // Solid Dark Space Navy
          card: '#0B1530',      // Solid Flat Card Navy
          cardHover: '#101F47', // Solid Hover Navy
          border: 'rgba(0, 196, 159, 0.25)', // Solid hairline teal border
        },
        twin: {
          blue: '#0052FF',      // Solid Cobalt Blue ("TWIN")
          teal: '#00C49F',      // Solid Emerald Teal ("CONNECT")
          gold: '#FF9F1C',      // Solid Golden Amber
          darkBlue: '#0A2052',
          darkTeal: '#00473B',
          darkGold: '#472B00',
        },
        slate: {
          light: '#F8FAFC',
          muted: '#94A3B8',
          dark: '#1E293B',
        }
      },
      fontFamily: {
        display: ['Outfit', 'Inter', 'sans-serif'],
        ui: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      borderRadius: {
        'card': '24px',         // Smooth rounded cards (NO SHARP RECTANGLES)
        'section': '28px',      // Smooth rounded sections
        'pill': '9999px',
      },
      boxShadow: {
        'flat-card': '0 8px 30px rgba(0, 0, 0, 0.4)',
        'flat-[#0052FF]': '0 0 0 2px #0052FF',
        'flat-[#00C49F]': '0 0 0 2px #00C49F',
      },
    },
  },
  plugins: [],
}
