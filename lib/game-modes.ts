export type GameModeId = "classic" | "silhouette" | "digievopath";

export const GAME_MODE_PATHS = ["/classic", "/silhouette", "/digievopath"] as const;

export type GameModePath = (typeof GAME_MODE_PATHS)[number];

export function isGameModePath(pathname: string): pathname is GameModePath {
  return (GAME_MODE_PATHS as readonly string[]).includes(pathname);
}

export const GAME_MODES: {
  id: GameModeId;
  href: GameModePath;
  label: string;
}[] = [
  { id: "classic", href: "/classic", label: "Classic" },
  { id: "silhouette", href: "/silhouette", label: "Silhouette" },
  { id: "digievopath", href: "/digievopath", label: "Digievopath" },
];
