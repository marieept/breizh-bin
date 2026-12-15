export const ETATS = {
  rouge: { label: "Rouge", fill: "#d64545", badgeBg: "#fde2e2", badgeText: "#b42318" },
  orange: { label: "Orange", fill: "#e8a82e", badgeBg: "#fdf0cf", badgeText: "#8a5a00" },
  vert: { label: "Vert", fill: "#2e8b57", badgeBg: "#d8f0df", badgeText: "#1f6b3a" },
};

export function etat(date) {
  if (!date) return "rouge";
  const j = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (j >= 90) return "rouge";
  if (j >= 30) return "orange";
  return "vert";
}