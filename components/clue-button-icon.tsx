import Image from "next/image";

type ClueButtonIconProps = {
  icon?: string;
  iconSrc?: string;
  unlocked: boolean;
};

export function ClueButtonIcon({
  icon,
  iconSrc,
  unlocked,
}: ClueButtonIconProps) {
  if (iconSrc) {
    return (
      <Image
        src={iconSrc}
        alt=""
        width={28}
        height={28}
        aria-hidden
        className={`h-7 w-7 object-contain brightness-0 invert sm:h-8 sm:w-8 ${
          unlocked ? "opacity-95" : "opacity-45"
        }`}
      />
    );
  }

  return <>{icon}</>;
}
