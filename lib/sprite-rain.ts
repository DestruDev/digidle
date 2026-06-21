export const SPRITE_RAIN_IMAGES = [
  "/images/16x16 sprites/demidevimon 1.PNG",
  "/images/16x16 sprites/demidevimon 2.PNG",
  "/images/16x16 sprites/demidevimon 3.PNG",
  "/images/16x16 sprites/demidevimon 4.PNG",
  "/images/16x16 sprites/gomamon 1.PNG",
  "/images/16x16 sprites/gomamon 2.PNG",
  "/images/16x16 sprites/gomamon 3.PNG",
  "/images/16x16 sprites/gomamon 4.PNG",
  "/images/16x16 sprites/patamon 1.PNG",
  "/images/16x16 sprites/patamon 2.PNG",
  "/images/16x16 sprites/patamon 3.PNG",
  "/images/16x16 sprites/patamon 4.PNG",
] as const;

export const CORRECT_GUESS_SPRITE_COUNT = 48;

export type FallingSprite = {
  id: string;
  src: string;
  left: number;
  duration: number;
  delay: number;
  drift: number;
  size: number;
  spin: number;
};

let spriteRainId = 0;

export function createFallingSprites(count: number): FallingSprite[] {
  return Array.from({ length: count }, () => {
    spriteRainId += 1;
    return {
      id: `sprite-rain-${spriteRainId}`,
      src: SPRITE_RAIN_IMAGES[
        Math.floor(Math.random() * SPRITE_RAIN_IMAGES.length)
      ],
      left: Math.random() * 100,
      duration: 2.2 + Math.random() * 2.3,
      delay: Math.random() * 0.7,
      drift: (Math.random() - 0.5) * 140,
      size: 18 + Math.random() * 14,
      spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 360),
    };
  });
}
