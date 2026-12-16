/** @type {import('tailwindcss').Config} */

module.exports = {
    content: [
        "./app/**/*.{js,jsx,ts,tsx}",
        "./src/**/*.{js,jsx,ts,tsx}",
        "./components/**/*.{js,jsx,ts,tsx}"
    ],

    presets: [require("nativewind/preset")],

    theme: {
        extend: {
            colors: {
                primary: "#D71920",
                secondary: "#0A1F44",
                background: "#FFF",
            },

            fontFamily: {
                inter: ["Calibri"],
            },
        },
    },

    plugins: [],
};