import Image from "next/image";

const US_FLAG_SRC = "/images/other/united-states-flag-icon.png";

type LocaleFlagIconProps = {
  locale: "en" | "es";
  className?: string;
  size?: number;
};

export function LocaleFlagIcon({
  locale,
  className = "h-5 w-5 shrink-0 rounded-sm object-cover",
  size = 20,
}: LocaleFlagIconProps) {
  if (locale === "en") {
    return (
      <Image
        src={US_FLAG_SRC}
        alt=""
        width={size}
        height={size}
        aria-hidden
        className={className}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 20 14"
      aria-hidden
      className={`${className} overflow-hidden`}
      width={size}
      height={Math.round(size * 0.7)}
    >
      <rect width="20" height="14" fill="#c60b1e" />
      <rect y="3.5" width="20" height="7" fill="#ffc400" />
    </svg>
  );
}
