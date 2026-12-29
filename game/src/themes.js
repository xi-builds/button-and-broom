// Four curated visual worlds grounded in indie art-direction references:
//   gris    — GRIS (watercolor blooms, cold-press paper, sepia ink, gold leaf)
//   ori     — Ori and the Will of the Wisps (3-layer twilight glade, god-rays)
//   persona — Persona 5 / Spider-Verse (punk-noir 4-color, halftone, CMYK)
//   celeste — Celeste Summit (4x4 Bayer-dithered 16-bit pixel art + bitmap font)

export const THEME_ORDER = ['gris', 'ori', 'persona', 'celeste'];

export const THEME_META = {
  gris:    { id: 'gris',    name: 'GRIS Watercolor', short: 'WC',  swatch: '#c97b63', swatchAccent: '#e2c078' },
  ori:     { id: 'ori',     name: 'Ori Spirit',      short: 'ORI', swatch: '#1d7a8c', swatchAccent: '#ffe285' },
  persona: { id: 'persona', name: 'P5 Pop-Noir',     short: 'P5',  swatch: '#e60023', swatchAccent: '#ffd400' },
  celeste: { id: 'celeste', name: 'Celeste Summit',  short: '16B', swatch: '#3c527a', swatchAccent: '#ffae42' },
};

/** Resolve active art world from lock or curling end progression. */
export function themeForState(st) {
  if (st.themeLock && THEME_META[st.themeLock]) return st.themeLock;
  const total = (st.thrown[0] || 0) + (st.thrown[1] || 0);
  if (total < 4) return 'celeste';
  if (total < 8) return 'ori';
  if (total < 12) return 'persona';
  return 'gris';
}

export function loadAssets() {}
