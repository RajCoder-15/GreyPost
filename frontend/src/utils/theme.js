export const THEME_KEY = "greypost-theme";
export const DEFAULT_THEME = "#F8EDEA";

export const themeOptions = [
  { name: "Classic", color: "#FFF8F5" },
  { name: "Blush", color: "#F8EDEA" },
  { name: "Lavender", color: "#F3ECF8" },
  { name: "Oat", color: "#F5EEE4" },
  { name: "Rose", color: "#F6E6EA" },
  { name: "Sage", color: "#EDF0E6" },
  { name: "Mauve", color: "#F0E9EE" }
];

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean.split("").map(c => c + c).join("")
      : clean;
  const n = parseInt(full, 16);

  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function getLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);

  const channel = value => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };

  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);

    if (saved && /^#[0-9a-fA-F]{6}$/.test(saved)) {
      return saved;
    }
  } catch {
    // storage not available
  }

  return DEFAULT_THEME;
}

// Mixes a color towards white. amount 0 = same color, 1 = white.
function toWhite({ r, g, b }, amount) {
  const mix = value => Math.round(value + (255 - value) * amount);
  return `${mix(r)}, ${mix(g)}, ${mix(b)}`;
}

export function applyTheme(color, save = true) {
  const rgb = hexToRgb(color);
  const root = document.documentElement;
  const isDark = getLuminance(color) < 0.35;

  // Page background
  root.style.setProperty("--gp-bg", color);

  // Navbar and inputs always stay light, so their dark text is always readable
  root.style.setProperty(
    "--gp-nav-bg",
    `rgba(${toWhite(rgb, isDark ? 0.92 : 0.55)}, 0.96)`
  );
  root.style.setProperty(
    "--gp-surface",
    `rgb(${toWhite(rgb, isDark ? 0.95 : 0.7)})`
  );

  // Text that sits directly on the page background follows the theme
  root.style.setProperty("--gp-text", isDark ? "#F7F1FA" : "#211A29");
  root.style.setProperty("--gp-text-muted", isDark ? "#D3C7DA" : "#6F6474");

  if (save) {
    try {
      localStorage.setItem(THEME_KEY, color);
    } catch {
      // storage not available
    }
  }
}

if (typeof window !== "undefined") {
  applyTheme(getSavedTheme(), false);
}