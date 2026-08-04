"use client";

import { DigimonPortrait } from "@/components/digimon-portrait";
import type { Digimon } from "@/lib/digimon";

const nameOverlayClass =
  "pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-[#2b2b2b]/70 px-0.5 py-0.5 text-center text-[8px] font-bold leading-tight text-white opacity-0 shadow-[0_-2px_6px_rgba(0,0,0,0.35)] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 [overflow-wrap:anywhere] sm:text-[10px]";

type GuessDigimonPortraitProps = {
  digimon: Digimon;
  sizes: string;
  className?: string;
  containerClassName?: string;
};

export function GuessDigimonPortrait({
  digimon,
  sizes,
  className = "object-cover",
  containerClassName = "h-full w-full",
}: GuessDigimonPortraitProps) {
  return (
    <span
      className={`group relative block ${containerClassName}`}
      aria-label={digimon.name}
    >
      <DigimonPortrait
        src={digimon.image}
        alt=""
        sizes={sizes}
        className={className}
        glow
      />
      <span aria-hidden className={nameOverlayClass}>
        {digimon.name}
      </span>
    </span>
  );
}
