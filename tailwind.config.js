/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Official MAVIX palette (from Nour) — do not deviate.
        navy: { 950: '#060913', 900: '#090D1A', 800: '#0C1224', 700: '#111834', 600: '#161E3E' },
        brand: { 50: '#F1EDFF', 300: '#B8A3FF', 400: '#9B7BFF', 500: '#8057FF', 600: '#6B41E8', 700: '#5530C4' },
        electric: { 300: '#8FBEFF', 400: '#63A6FF', 500: '#398BFF', 600: '#2470E0' },
        ink: { 100: '#F2F4FA', 300: '#C9CFE0', 400: '#9AA3BC', 500: '#6C7692' },
      },
      fontFamily: {
        sans: ['Cairo', 'Space Grotesk', 'system-ui', 'Segoe UI', 'sans-serif'],
        display: ['Space Grotesk', 'Cairo', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'brand-grad': 'linear-gradient(135deg,#8057FF 0%,#398BFF 100%)',
        'brand-soft': 'linear-gradient(135deg,rgba(128,87,255,0.16) 0%,rgba(57,139,255,0.10) 100%)',
      },
      boxShadow: {
        glow: '0 0 70px -18px rgba(128,87,255,0.65)',
        'glow-sm': '0 0 26px -8px rgba(128,87,255,0.6)',
        'glow-blue': '0 0 40px -12px rgba(57,139,255,0.7)',
        card: '0 24px 60px -30px rgba(0,0,0,0.9)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        pulseGlow: { '0%,100%': { opacity: '0.4' }, '50%': { opacity: '0.8' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { float: 'float 7s ease-in-out infinite', pulseGlow: 'pulseGlow 5s ease-in-out infinite', rise: 'rise .35s ease-out both' },
    },
  },
  plugins: [],
}
