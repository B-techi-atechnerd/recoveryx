/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                fedex: {
                    purple: '#4D148C',
                    orange: '#FF6600',
                    grey: '#F2F2F2',
                    lightPurple: '#663399', // A slightly lighter variant
                }
            },
            fontFamily: {
                sans: ['Inter', 'Roboto', 'sans-serif'], // Assuming Google Fonts
            }
        },
    },
    plugins: [],
}
