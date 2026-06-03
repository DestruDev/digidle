export type GameModeId = "classic" | "digivolutionpath";

export const GAME_MODE_PATHS = ["/classic", "/digivolutionpath"] as const;

export type GameModePath = (typeof GAME_MODE_PATHS)[number];

export function isGameModePath(pathname: string): pathname is GameModePath {
  return (GAME_MODE_PATHS as readonly string[]).includes(pathname);
}

export function getGameModeIdFromPath(pathname: string): GameModeId | null {
  const mode = GAME_MODES.find((m) => m.href === pathname);
  return mode?.id ?? null;
}

export const GAME_MODES: {
  id: GameModeId;
  href: GameModePath;
  label: string;
}[] = [
  { id: "classic", href: "/classic", label: "Classic" },
  {
    id: "digivolutionpath",
    href: "/digivolutionpath",
    label: "Digivolution Path",
  },
];
