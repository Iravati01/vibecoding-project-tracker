/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand & surfaces
        'brand-primary': '#1E293B',
        'brand-accent': '#0F766E',
        'surface-page': '#F8F7F4',
        'surface-card': '#FFFFFF',
        'text-primary': '#18181B',
        'text-muted': '#64748B',

        // Task type (M6 tag-style)
        feature: '#0284C7',
        bug: '#E11D48',

        // Due-date states (M8 due-tint)
        'due-safe': '#0D9488',
        'due-warning': '#D97706',
        'due-overdue': '#DC2626',
        'due-neutral': '#94A3B8',
      },
    },
  },
  plugins: [],
};