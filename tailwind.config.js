module.exports = {
    theme: {
        container: {
            center: true,
            padding: '2rem',
            screens: {
                sm: '640px',
                md: '768px',
                lg: '1024px',
                xl: '1280px',
                '2xl': '1400px',
            },
        },
        extend: {
            fontFamily: {
                'sans': ['var(--font-quicksand)', 'sans-serif'],
                'libre-baskerville': ['var(--font-libre-baskerville)', 'serif'],
            },
            keyframes: {
                breathing: {
                    '0%, 100%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.1)' },
                },
                'bounce-gentle': {
                    '0%, 100%': {
                        transform: 'translateY(0) scale(1.1)',
                    },
                    '50%': {
                        transform: 'translateY(-8px) scale(1.15)',
                    },
                },
                scroll: {
                    '0%': { transform: 'translateX(0)' },
                    '100%': { transform: 'translateX(-100%)' },
                },
                'marquee-slow': {
                    '0%': { transform: 'translateX(0%)' },
                    '100%': { transform: 'translateX(-100%)' },
                },
                'marquee-vertical': {
                    from: { transform: 'translateY(0)' },
                    to: { transform: 'translateY(calc(-100% - var(--gap)))' },
                },
            },
            animation: {
                'breathing': 'breathing 2s ease-in-out infinite',
                'bounce-gentle': 'bounce-gentle 2s ease-in-out infinite',
                'scroll': 'scroll 20s linear infinite',
                'marquee-slow': 'marquee-slow 40s linear infinite',
                'marquee-vertical': 'marquee-vertical var(--duration) linear infinite',
            },
        },
    },
} 