/**
 * Atlas Pulse v3 design tokens (TypeScript mirror).
 * CSS in `src/app/globals.css` is the source of truth.
 *
 * Dark-first · Rose primary · Orange energy · Gold premium · Magenta creator.
 * No cyan. No SaaS blue. No dashboard purple.
 */

export const designTokens = {
  brand: {
    name: "Atlas Pulse",
    tagline: "Discover the world around you instantly.",
    philosophy: [
      "Media is the hero — UI stays 90% black / white / gray",
      "Accents are 10% — rose, orange, gold, magenta",
      "Premium discovery network — not a marketplace dashboard",
      "Human, social, restrained",
    ],
  },

  colors: {
    named: {
      rose: "#FF375F",
      orange: "#FF8A3D",
      gold: "#F5C76A",
      magenta: "#D946EF",
      glow: "linear-gradient(135deg, #FF375F 0%, #FF8A3D 50%, #F5C76A 100%)",
    },
    dark: {
      background: "#050505",
      surface: "#111111",
      elevated: "#18181B",
      floating: "#242428",
      foreground: "#FFFFFF",
      foregroundSecondary: "#E4E4E7",
      mutedForeground: "#A1A1AA",
      disabled: "#71717A",
      primary: "#FF375F",
      energy: "#FF8A3D",
      premium: "#F5C76A",
      creator: "#D946EF",
    },
    light: {
      background: "#FAFAFA",
      surface: "#FFFFFF",
      foreground: "#09090B",
      mutedForeground: "#52525B",
      primary: "#E11D48",
      energy: "#F97316",
      premium: "#D4A24C",
      creator: "#D946EF",
    },
  },

  typography: {
    fontSans: "var(--font-sans)",
    fontDisplay: "var(--font-display)",
    scale: {
      display: { size: "2.25rem", lineHeight: "1.1", weight: "700" },
      page: { size: "1.625rem", lineHeight: "1.2", weight: "700" },
      section: { size: "1.125rem", lineHeight: "1.3", weight: "600" },
      body: { size: "0.9375rem", lineHeight: "1.5", weight: "400" },
      caption: { size: "0.8125rem", lineHeight: "1.35", weight: "400" },
      label: { size: "0.6875rem", lineHeight: "1.25", weight: "600" },
    },
  },

  spacing: {
    pageX: "1rem",
    navHeight: "3.25rem",
    sidebarWidth: "15rem",
    mobileNavHeight: "4.25rem",
    floatingNavInset: "0.75rem",
    stickyCtaHeight: "4.75rem",
    touchMin: "2.75rem",
  },

  radius: {
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.25rem",
    "2xl": "1.5rem",
    full: "9999px",
  },

  shadow: {
    soft: "0 8px 32px rgba(0,0,0,0.45)",
    media: "0 20px 50px rgba(0,0,0,0.55)",
    glowRose: "0 0 24px rgba(255,55,95,0.35)",
  },

  motion: {
    fast: "120ms",
    base: "200ms",
    slow: "320ms",
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
} as const;

export type DesignTokens = typeof designTokens;
