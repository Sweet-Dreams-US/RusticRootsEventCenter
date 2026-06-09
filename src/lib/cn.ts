// Tiny className combiner — no dependency needed.
export const cn = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

// Accent → gradient + solid mappings, shared by Photo placeholders, chips, etc.
export const ACCENTS: Record<string, { from: string; to: string; solid: string; text: string }> = {
  wine: { from: "#7a2b45", to: "#481325", solid: "#6f2640", text: "#f6efe3" },
  merlot: { from: "#a0324f", to: "#6f2640", solid: "#8a2b47", text: "#f6efe3" },
  clay: { from: "#cf6e44", to: "#a8442a", solid: "#c0603a", text: "#f6efe3" },
  ember: { from: "#bd5536", to: "#8c2f1c", solid: "#a8442a", text: "#f6efe3" },
  sage: { from: "#a4b08c", to: "#5e6b4a", solid: "#93a07c", text: "#241319" },
  vine: { from: "#6f7d57", to: "#404a32", solid: "#5e6b4a", text: "#f6efe3" },
  gold: { from: "#e4bd6a", to: "#be8c3c", solid: "#be8c3c", text: "#241319" },
  honey: { from: "#e9c178", to: "#cf9a3e", solid: "#dda94b", text: "#241319" },
  plum: { from: "#503658", to: "#241726", solid: "#3d2b41", text: "#f6efe3" },
  blush: { from: "#e6bcaf", to: "#c98572", solid: "#dca293", text: "#241319" },
  stone: { from: "#d8c6a8", to: "#b09a78", solid: "#cbb89c", text: "#241319" },
  cream: { from: "#fbf7ef", to: "#e7d8c0", solid: "#f6efe3", text: "#241319" },
};

export const accentGradient = (key: string, deg = 145) => {
  const a = ACCENTS[key] ?? ACCENTS.wine;
  return `linear-gradient(${deg}deg, ${a.from}, ${a.to})`;
};
