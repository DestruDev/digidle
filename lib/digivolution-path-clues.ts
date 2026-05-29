export const DIGIVOLUTION_PATH_SILHOUETTE_UNLOCK_AT = 8;

export function isDigivolutionPathSilhouetteUnlocked(
  guessCount: number,
): boolean {
  return guessCount >= DIGIVOLUTION_PATH_SILHOUETTE_UNLOCK_AT;
}

export function triesUntilSilhouetteUnlock(guessCount: number): number {
  return Math.max(0, DIGIVOLUTION_PATH_SILHOUETTE_UNLOCK_AT - guessCount);
}
