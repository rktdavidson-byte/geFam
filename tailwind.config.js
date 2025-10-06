/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.tsx",
    "./index.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./hooks/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'mokafi-black': '#0F172A', // Main background
        'mokafi-slate': '#1E293B', // Card background
        'mokafi-slate-hover': '#293548',
        'mokafi-border': '#334155',
        'mokafi-emerald': '#10B981',
        'mokafi-emerald-hover': '#059669',
        'mokafi-purple': '#8B5CF6',
        'mokafi-blue': '#3B82F6',
        'mokafi-red': '#EF4444',
        'mokafi-text-light': '#E2E8F0',
        'mokafi-text-dark': '#94A3B8',
      }
    }
  },
  plugins: [],
}