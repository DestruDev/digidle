/** Fixed guess grid text size (formerly "Huge" in settings). */
const GUESS_HEADER_TEXT_CLASS = "text-[9px] sm:text-[11px]";

const GUESS_CELL_TEXT_CLASS =
  "text-[12px] sm:text-[13px]";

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
