/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // ── Riso Print palette ─────────────────────────────────────────────
        // Same values as the app (MindClear repo: mobile/src/themes/colors.ts).
        // The cream/gold names are kept so every page recolors at once, the
        // way the app did it: "gold" now holds the riso orange family.
        // The named families. Prefer these when writing new markup:
        // bg-cream, bg-cream-warm, text-ink-muted, border-hairline, text-gold-deep.
        cream: {
          DEFAULT: "#F6F1E7", // riso paper, page background
          warm: "#FFFDF8",    // cards, raised panels
        },
        ink: {
          DEFAULT: "#14263D", // headlines, primary text
          muted: "#3E4F66",   // body copy
          soft: "#56647A",    // tertiary text
          faint: "#5F6C80",   // captions, metadata
        },
        gold: {
          DEFAULT: "#FF6C2F", // riso orange: fills and rules, never text
          deep: "#B83C0C",    // orange that is dark enough for text on paper
          light: "#FFC2A3",   // orange at low emphasis
          dark: "#14263D",    // text on orange fills
        },
        riso: { teal: "#00A19A", yellow: "#FFE14D" },
        hairline: "#D8D0BF",  // borders, rules

        // ── shadcn/ui semantic slots, mapped onto Riso Print ───────────────
        // components/ui/* read these. Changing one restyles those primitives.
        border: "#D8D0BF",
        input: "#D8D0BF",
        ring: "#FF6C2F",
        background: "#F6F1E7",
        foreground: "#14263D",
        primary: {
          DEFAULT: "#14263D",
          foreground: "#FFFDF8",
        },
        secondary: {
          DEFAULT: "#FFFDF8",
          foreground: "#14263D",
        },
        accent: {
          DEFAULT: "#FFFDF8",
          foreground: "#B83C0C",
        },
        muted: {
          DEFAULT: "#FFFDF8",
          foreground: "#56647A",
        },
        card: {
          DEFAULT: "#FFFDF8",
          foreground: "#14263D",
        },
        popover: {
          DEFAULT: "#FFFDF8",
          foreground: "#14263D",
        },
        destructive: {
          DEFAULT: "#B91C1C",
          foreground: "#FFFDF8",
        },
        success: "#10B981",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        display: ["var(--font-display)", "sans-serif"],
        hand: ["var(--font-hand)", "Comic Sans MS", "cursive"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
