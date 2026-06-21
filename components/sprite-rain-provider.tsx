"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  createFallingSprites,
  type FallingSprite,
} from "@/lib/sprite-rain";

type SpriteRainContextValue = {
  triggerSpriteRain: (count: number) => void;
};

const SpriteRainContext = createContext<SpriteRainContextValue | null>(null);

function SpriteRainOverlay({ sprites }: { sprites: FallingSprite[] }) {
  if (typeof document === "undefined" || sprites.length === 0) return null;

  return createPortal(
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      aria-hidden
    >
      {sprites.map((sprite) => (
        <img
          key={sprite.id}
          src={sprite.src}
          alt=""
          draggable={false}
          className="sprite-rain-item"
          style={
            {
              left: `${sprite.left}%`,
              width: `${sprite.size}px`,
              height: `${sprite.size}px`,
              animationDuration: `${sprite.duration}s`,
              animationDelay: `${sprite.delay}s`,
              "--sprite-drift": `${sprite.drift}px`,
              "--sprite-spin": `${sprite.spin}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>,
    document.body,
  );
}

export function SpriteRainProvider({ children }: { children: ReactNode }) {
  const [sprites, setSprites] = useState<FallingSprite[]>([]);

  const triggerSpriteRain = useCallback((count: number) => {
    if (count <= 0) return;

    const nextSprites = createFallingSprites(count);
    setSprites((current) => [...current, ...nextSprites]);

    const maxLifetimeMs =
      Math.max(...nextSprites.map((s) => (s.duration + s.delay) * 1000)) + 200;

    window.setTimeout(() => {
      setSprites((current) =>
        current.filter((sprite) => !nextSprites.some((next) => next.id === sprite.id)),
      );
    }, maxLifetimeMs);
  }, []);

  const value = useMemo(
    () => ({
      triggerSpriteRain,
    }),
    [triggerSpriteRain],
  );

  return (
    <SpriteRainContext.Provider value={value}>
      {children}
      <SpriteRainOverlay sprites={sprites} />
    </SpriteRainContext.Provider>
  );
}

export function useSpriteRain() {
  const context = useContext(SpriteRainContext);
  if (!context) {
    throw new Error("useSpriteRain must be used within SpriteRainProvider");
  }
  return context;
}
