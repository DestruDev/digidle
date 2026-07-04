"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { GameInfoContent } from "@/components/game-info-content";
import { GameModal } from "@/components/game-modal";
import { useTranslations } from "@/components/game-settings-provider";

const iconButtonClass =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-[#c9a86a]/80 bg-[#2b2b2b]/95 text-white shadow-lg backdrop-blur-sm outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] hover:bg-[#383838] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-12 sm:w-12";

const footerHoverLabelClass =
  "pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-[#c9a86a]/60 bg-[#2b2b2b]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:text-xs";

const KOFI_ICON_SRC = "/images/other/ko-fi-icon.png";
const KOFI_URL = "https://ko-fi.com/destrudev";

function FooterIconButton({
  hoverLabel,
  ariaLabel,
  onClick,
  ariaExpanded,
  className = iconButtonClass,
  children,
}: {
  hoverLabel: string;
  ariaLabel: string;
  onClick: () => void;
  ariaExpanded: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="group relative">
      <span aria-hidden className={footerHoverLabelClass}>
        {hoverLabel}
      </span>
      <button
        type="button"
        onClick={onClick}
        className={className}
        aria-haspopup="dialog"
        aria-expanded={ariaExpanded}
        aria-label={ariaLabel}
      >
        {children}
      </button>
    </div>
  );
}

function FooterLinkButton({
  href,
  hoverLabel,
  ariaLabel,
  children,
}: {
  href: string;
  hoverLabel: string;
  ariaLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="group relative">
      <span aria-hidden className={footerHoverLabelClass}>
        {hoverLabel}
      </span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={iconButtonClass}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    </div>
  );
}

export function PageFooterActions() {
  const t = useTranslations();
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <div className="mt-12 flex w-full flex-col items-center gap-3">
        <div className="flex justify-center gap-3">
          <FooterIconButton
          hoverLabel={t.nav.about}
          ariaLabel={t.nav.aboutGame}
          onClick={() => setInfoOpen(true)}
          ariaExpanded={infoOpen}
          className={`${iconButtonClass} font-serif text-xl font-bold italic`}
        >
          i
        </FooterIconButton>
        <FooterLinkButton
          href={KOFI_URL}
          hoverLabel={t.nav.supportKofi}
          ariaLabel={t.nav.supportKofi}
        >
          <Image
            src={KOFI_ICON_SRC}
            alt=""
            width={32}
            height={32}
            aria-hidden
            className="h-8 w-8 object-contain sm:h-9 sm:w-9"
          />
        </FooterLinkButton>
        </div>
        <p className="text-[10px] text-[#ffcb05]/80 sm:text-xs">digiguessr.com</p>
      </div>

      <GameModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title={t.aboutModal.title}
      >
        <GameInfoContent />
      </GameModal>
    </>
  );
}
