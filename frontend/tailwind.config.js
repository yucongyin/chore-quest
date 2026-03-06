/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        quest: {
          bg:      '#0a0a14',
          surface: '#12121f',
          card:    '#1a1a2e',
          border:  '#2a2a45',
          accent:  '#7c3aed',
          'accent-light': '#a78bfa',
          muted:   '#94a3b8',
        },
        priority: {
          urgent: '#ef4444',
          high:   '#f97316',
          medium: '#eab308',
          low:    '#22c55e',
        },
        status: {
          todo:     '#6366f1',
          progress: '#f59e0b',
          done:     '#10b981',
        },
      },
      fontFamily: {
        quest: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow':  'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'slide-up':    'slideUp 0.3s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
        'glow':        'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        slideUp:    { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideRight: { from: { opacity: 0, transform: 'translateX(-20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        glow:       { from: { boxShadow: '0 0 5px #7c3aed40' }, to: { boxShadow: '0 0 20px #7c3aed80' } },
      },
    },
  },
  plugins: [],
};
