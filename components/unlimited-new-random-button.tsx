"use client";

type UnlimitedNewRandomButtonProps = {
  onClick: () => void;
  label: string;
};

export function UnlimitedNewRandomButton({
  onClick,
  label,
}: UnlimitedNewRandomButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex shrink-0 items-center justify-center self-stretch whitespace-nowrap rounded border-2 border-[#c9a86a]/60 bg-[#2b2b2b] px-3 py-2.5 text-[11px] font-bold uppercase tracking-wide text-white transition hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-4 sm:text-xs"
    >
      {label}
    </button>
  );
}
