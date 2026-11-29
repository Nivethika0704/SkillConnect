/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                primary: '#5125E8',
                secondary: '#7048F5',
                'light-purple': '#EDEBFF',
                'app-bg': '#F7F7FF',
                'dark-text': '#171638',
                'muted-text': '#77758F',
                'success-green': '#21B875',
                'warning-orange': '#FFA726',
                'error-red': '#EF4444',
            },
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
            },
            boxShadow: {
                card: '0 8px 24px -4px rgba(81, 37, 232, 0.08), 0 2px 6px -1px rgba(23, 22, 56, 0.04)',
                purple: '0 10px 25px -5px rgba(81, 37, 232, 0.35)',
            },
        },
    },
    plugins: [],
};

