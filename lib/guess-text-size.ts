/** Fixed guess grid text size (formerly "Huge" in settings). */
const GUESS_HEADER_TEXT_CLASS = "text-[9px] sm:text-[11px]";

const GUESS_CELL_TEXT_CLASS =
  "text-[12px] sm:text-[13px]";

const GUESS_TRAITS_CELL_TEXT_CLASS =
  "text-[11px] sm:text-[12px]";

export function guessHeaderTextClass(): string {
  return GUESS_HEADER_TEXT_CLASS;
}

export function guessCellTextClass(value: string): string {
  const hasSpace = /\s/.test(value);
  const base =
    "block w-full min-w-0 px-1 text-center font-bold leading-[1.15] text-white ";
  const wrap = hasSpace ? " [overflow-wrap:anywhere]" : "";
  return `${base}${GUESS_CELL_TEXT_CLASS}${wrap}`;
}

export function guessTraitsCellTextClass(): string {
  const base =
    "block w-full min-w-0 px-1 text-center font-bold leading-[1.15] text-white ";
  return `${base}${GUESS_TRAITS_CELL_TEXT_CLASS}`;
}

/** One trait label; nowrap keeps multi-word traits (e.g. Olympos XII) on a single line. */
export function guessTraitsLineClass(): string {
  return `text-center font-bold leading-[1.15] text-white whitespace-nowrap ${GUESS_TRAITS_CELL_TEXT_CLASS}`;
}
