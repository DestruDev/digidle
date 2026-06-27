"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "@/components/game-settings-provider";

type GameModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
};

export function GameModal({ open, onClose, title, children }: GameModalProps) {
  const t = useTranslations();
  const dialogId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={close}
    >
      <div
        id={dialogId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${dialogId}-title`}
        className="relative flex max-h-[min(85vh,100%)] w-full max-w-lg flex-col border border-[#c9a86a] bg-[#2b2b2b] px-6 pb-6 pt-10 shadow-2xl sm:px-8 sm:pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="absolute -right-2 -top-2 z-10 flex h-8 w-8 items-center justify-center bg-[#c0392b] text-lg font-bold leading-none text-white shadow-md outline-none transition hover:bg-[#a93226] focus-visible:ring-2 focus-visible:ring-white"
          aria-label={t.common.close}
        >
          ×
        </button>

        <div className="shrink-0 pr-6">
          <h2
            id={`${dialogId}-title`}
            className="font-serif text-2xl font-normal text-white sm:text-3xl"
          >
            {title}
          </h2>
          <hr className="mt-4 border-t border-white/40" />
        </div>

        <div className="mt-6 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 font-[family-name:var(--font-geist-sans)] text-[10px] leading-relaxed text-white/95 sm:text-[11px]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
