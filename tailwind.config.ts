import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ── Färgpalett ──────────────────────────────────────────────
      colors: {
        // Bento-paletten (designriktning 1a, 2026-11-27).
        // Ljus kräm, mörk "bläck"-grön text, mossgrönt som primärfärg och
        // tomatrött för de viktigaste knapparna. Skalorna behåller sina namn så
        // att alla sidor och admin följer med utan att varje klass skrivs om.

        // Neutral skala: varm i stället för Tailwinds kalla grå.
        // 600 = dämpad text (#5c6b60), 900 = bläck (#1c2a20).
        gray: {
          50:  "#faf8f2",
          100: "#f1eee5",
          200: "#e5e1d4",
          300: "#d0cbbb",
          400: "#a3a291",
          500: "#7a8276",
          600: "#5c6b60",
          700: "#43524a",
          800: "#2c3d31",
          900: "#1c2a20",
          950: "#121c15",
        },

        // Mossgrön ramp. 700 = primärfärgen #4a7c59, 100 = "Lätt" (#dcebd4).
        green: {
          50:  "#eef5ea",
          100: "#dcebd4",
          200: "#c6dcc3",
          300: "#a5c6a9",
          400: "#7fa98a",
          500: "#62916f",
          600: "#558a65",
          700: "#4a7c59",
          800: "#3b6448",
          900: "#2c4b36",
          950: "#1c2a20",
        },

        // Sage – neutraler med grön ton: kantlinjer, dämpad text, ytor
        sage: {
          50:  "#f7f5ee",
          100: "#ece8dc",
          200: "#e0dccd",
          300: "#c6c2b0",
          400: "#a3a492",
          500: "#84907f",
          600: "#5c6b60",   // dämpad text
          700: "#46554a",
          800: "#2c3d31",   // chips i mörka block
          900: "#1c2a20",   // bläck
        },

        // Harvest – tomatrött. 500 = CTA (#e8553e, mörk text ovanpå),
        // 200 = persika (#ffd0b8), 700 = sektionsetiketter (#b8402c).
        harvest: {
          50:  "#fff4ef",
          100: "#ffe3d6",
          200: "#ffd0b8",
          300: "#f9ab8f",
          400: "#f17e64",
          500: "#e8553e",
          600: "#cf4631",
          700: "#b8402c",
          800: "#8f2f1f",
          900: "#6b2418",
        },

        // Earth – varma jordtoner
        earth: {
          50:  "#faf7f2",
          100: "#f2ebe0",
          200: "#e4d5be",
          300: "#d4b994",
          400: "#c29870",
          500: "#b37f55",
          600: "#9a6748",
          700: "#7f523c",
          800: "#694436",
          900: "#573830",
        },

        // Cream – bakgrunder. 50 = sidans bakgrund, 100 = kortens hover.
        cream: {
          50:  "#f4f1e6",
          100: "#fbfaf4",
          200: "#ece8da",
          300: "#e3decd",
          400: "#d6cfba",
          500: "#c7bea4",
        },

        // Forest – mörka block
        forest: {
          600: "#2c3d31",
          700: "#22332a",
          800: "#1c2a20",
        },

        // Svårighetsgrader och bildytor ur designen
        level: {
          easy:   "#dcebd4",
          medium: "#ffe3c2",
          hard:   "#ffd0c6",
        },
        placeholder: "#e4ebdc",
      },

      // ── Typografi ────────────────────────────────────────────────
      fontFamily: {
        sans:    ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-bricolage)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.65rem", { lineHeight: "1rem" }],
      },

      // ── Radier ───────────────────────────────────────────────────
      borderRadius: {
        "2xl":  "1.25rem",   // 20px – små kort
        "3xl":  "1.5rem",    // 24px – kort
        "4xl":  "1.75rem",   // 28px – stora block
        pill:   "9999px",    // buttons pill-style
      },

      // ── Skuggor ──────────────────────────────────────────────────
      boxShadow: {
        xs:           "0 1px 2px rgba(0,0,0,0.05)",
        soft:         "0 2px 15px -3px rgba(0,0,0,0.07), 0 10px 20px -2px rgba(0,0,0,0.04)",
        card:         "0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.05)",
        "card-hover": "0 4px 20px rgba(0,0,0,0.10), 0 8px 32px rgba(0,0,0,0.06)",
        "inner-sm":   "inset 0 1px 3px rgba(0,0,0,0.07)",
        green:        "0 4px 14px rgba(74,124,89,0.22)",
        harvest:      "0 4px 14px rgba(232,85,62,0.25)",
      },

      // ── Animationer ──────────────────────────────────────────────
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "slide-down": {
          from: { opacity: "0", transform: "translateY(-8px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in":    "fade-in 0.2s ease-out",
        "slide-up":   "slide-up 0.25s ease-out",
        "slide-down": "slide-down 0.2s ease-out",
        shimmer:      "shimmer 1.5s infinite",
      },

      // ── Bakgrunder ───────────────────────────────────────────────
      backgroundImage: {
        "gradient-radial":  "radial-gradient(var(--tw-gradient-stops))",
        "gradient-nature":  "linear-gradient(135deg, #eef5ea 0%, #f4f1e6 100%)",
        "gradient-green":   "linear-gradient(135deg, #558a65 0%, #3b6448 100%)",
        "gradient-harvest": "linear-gradient(135deg, #e8553e 0%, #b8402c 100%)",
        "gradient-hero":    "linear-gradient(135deg, #eef5ea 0%, #f4f1e6 100%)",
      },

      // ── Spacing extras ───────────────────────────────────────────
      spacing: {
        "4.5": "1.125rem",
        "13":  "3.25rem",
        "15":  "3.75rem",
        "18":  "4.5rem",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
