export type ClassicFeedbackTone =
  | "match"
  | "partial"
  | "miss"
  | "duplicate";

export type ClassicFeedbackColors = Record<ClassicFeedbackTone, string>;

const defaultColors: ClassicFeedbackColors = {
  match: "#3d9c46",
  partial: "#e07b39",
  miss: "#b83a3a",
  duplicate: "#e6b800",
};

const colorBlindColors: ClassicFeedbackColors = {
  match: "#4a9fd4",
  partial: "#c9a227",
  miss: "#e07b39",
  duplicate: "#ffcb05",
};

export function getClassicFeedbackColors(
  colorBlindMode: boolean,
): ClassicFeedbackColors {
  return colorBlindMode ? colorBlindColors : defaultColors;
}

/** Solid cell/row background — same mapping Classic guess cells use. */
export function getFeedbackBackgroundColor(
  tone: ClassicFeedbackTone,
  colorBlindMode: boolean,
): string {
  return getClassicFeedbackColors(colorBlindMode)[tone];
}

function withAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace("#", "");
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getFeedbackRowStyles(
  tone: ClassicFeedbackTone,
  colorBlindMode: boolean,
): { borderColor: string; backgroundColor: string } {
  const hex = getFeedbackBackgroundColor(tone, colorBlindMode);
  return {
    borderColor: withAlpha(hex, 0.75),
    backgroundColor: hex,
  };
}

export function pathRelationToFeedbackTone(
  relation: "correct" | "evolves-from" | "evolves-to" | "off-path",
  correct: boolean,
): ClassicFeedbackTone {
  if (correct) return "match";
  if (relation === "off-path") return "miss";
  return "partial";
}

export function digivolutionGuessToFeedbackTone(
  result: {
    correct: boolean;
    relation: "correct" | "evolves-from" | "evolves-to" | "off-path";
    identicalEvolutionParameters?: boolean;
  },
): ClassicFeedbackTone {
  if (result.correct) return "match";
  if (result.identicalEvolutionParameters) return "duplicate";
  return pathRelationToFeedbackTone(result.relation, result.correct);
}
