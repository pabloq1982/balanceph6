/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta premium
        silk: "#FBF7F8",
        ink: "#1B1B1F",

        roseSoft: "#F7D6E3",
        roseGold: "#E07AA4",
        champagne: "#E8C7A5",
        gold: "#D7B46A",
        silver: "#D7D8DE",
      },
      boxShadow: {
        soft: "0 18px 38px rgba(0,0,0,.08)",
      },
      borderRadius: {
        "3xl": "1.75rem",
      },
    },
  },
  plugins: [],
}
