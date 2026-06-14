import Image from "next/image";

type DigimonPortraitProps = {
  src: string;
  alt?: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

/** Digimon portrait served directly from /public — skips Next.js image optimization. */
export function DigimonPortrait({
  src,
  alt = "",
  sizes,
  className = "object-cover",
  priority = false,
}: DigimonPortraitProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      priority={priority}
      className={className}
    />
  );
}
