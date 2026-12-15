import aspectRatio from '@tailwindcss/aspect-ratio';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],

	theme: {
		extend: {
      colors: {
        "dark-gray": "#222222",
        gray: {
          DEFAULT: "#474747",
          200: "#e5e7eb",
          400: "#9ca3af",
          500: "#6b7280",
          600: "#4b5563",
          700: "#374151",
          900: "#111827"
        },
        "light-gray": "#808080",
        "lightest-gray": "#a3a3a3",
        black: "#090A0B",
        navy: "#3C6997",
        "sky-blue":"#5ADBFF",
        "yellow": "#FFDD4A",
        "orange": "#FE9000"
      },
      fontFamily: {
        code: ["VT323"], 
        montserrat: ["Montserrat"],
        dyslexic: ["OpenDyslexic"],
        monospace: ["Inconsolata"],
        base: ["Karla"]
      }
    }
	},

	plugins: [forms, aspectRatio]
};
