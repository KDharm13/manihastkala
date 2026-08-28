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
        brand: {
          primary: '#8B5E3C',      // Earthy warm brown
          secondary: '#C49A6C',    // Soft warm sand
          accent: '#D4AF37',       // Gold accent
          bg: '#FAF7F2',           // Premium warm cream background
          text: '#2F2F2F',         // Charcoal text for high readability
          muted: '#6F6F6F',        // Muted gray/brown for captions
          lightBg: '#F3ECE0',      // Slightly darker cream for cards/sections
          darkBg: '#120F0D',       // Dark theme background
          darkCard: '#1D1815',     // Dark theme card
          darkText: '#FAF7F2',     // Dark theme text
          darkBorder: '#2E2721',   // Dark theme border
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(139, 94, 60, 0.08)',
        'premium-lg': '0 10px 30px -4px rgba(139, 94, 60, 0.12)',
        'gold': '0 4px 15px -3px rgba(212, 175, 55, 0.25)',
        'glass': '0 8px 32px 0 rgba(139, 94, 60, 0.04)',
      },
      backgroundImage: {
        'grain-pattern': "url('data:image/svg+xml,%3Csvg viewBox=\"0 0 200 200\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noiseFilter\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.65\" numOctaves=\"3\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"100%25\" height=\"100%25\" filter=\"url(%23noiseFilter)\" opacity=\"0.015\"/%3E%3C/svg%3E')",
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'float-medium': 'float 5s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.8 },
        }
      }
    },
  },
  plugins: [],
}
