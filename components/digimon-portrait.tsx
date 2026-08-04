import Image from "next/image";

/** Soft gold halo behind Digimon sprites (shared by Classic guesses & Digi-Path nodes). */
export const DIGIMON_SPRITE_GLOW =
  "[filter:drop-shadow(0_2px_8px_rgba(255,200,0,0.4))]";

type DigimonPortraitProps = {
  src: string;
  alt?: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  glow?: boolean;
};

/** Digimon portrait served directly from /public — skips Next.js image optimization. */
export function DigimonPortrait({
  src,
  alt = "",
  sizes,
  className = "object-cover",
  priority = false,
  glow = false,
}: DigimonPortraitProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      priority={priority}
      className={glow ? `${className} ${DIGIMON_SPRITE_GLOW}` : className}
    />
  );
}
