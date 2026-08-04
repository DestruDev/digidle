"use client";

import { useEffect, useRef, useState } from "react";

const CONFIRM_TIMEOUT_MS = 5000;

type UnlimitedNewRandomButtonProps = {
  onClick: () => void;
  label: string;
  confirmLabel?: string;
  variant?: "default" | "primary" | "danger";
};

export function UnlimitedNewRandomButton({
  onClick,
  label,
  confirmLabel,
  variant = "default",
}: UnlimitedNewRandomButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setConfirming(false);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [label, confirmLabel]);

  const className =
    variant === "primary"
      ? "inline-flex w-full shrink-0 items-center justify-center self-stretch whitespace-nowrap rounded border-2 border-[#c9a86a]/80 bg-[#ffcb05] px-3 py-2.5 text-[11px] font-bold uppercase tracking-wide text-[#141414] shadow-[0_3px_0_#b8960a] transition hover:brightness-105 active:translate-y-px active:shadow-[0_2px_0_#b8960a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcb05] focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-4 sm:text-xs"
      : "inline-flex shrink-0 items-center justify-center self-stretch whitespace-nowrap rounded border-2 border-[#c9a86a]/60 bg-[#2b2b2b] px-3 py-2.5 text-[11px] font-bold uppercase tracking-wide text-white transition hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-4 sm:text-xs";

  const showConfirm = Boolean(confirmLabel && confirming);

  return (
    <button
      type="button"
      onClick={() => {
        if (confirmLabel && !confirming) {
          setConfirming(true);
          if (timeoutRef.current !== null) {
            window.clearTimeout(timeoutRef.current);
          }
          timeoutRef.current = window.setTimeout(() => {
            setConfirming(false);
            timeoutRef.current = null;
          }, CONFIRM_TIMEOUT_MS);
          return;
        }

        if (timeoutRef.current !== null) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        setConfirming(false);
        onClick();
      }}
      className={className}
    >
      {confirmLabel ? (
        <span className="grid place-items-center">
          <span
            className={`col-start-1 row-start-1 ${
              showConfirm ? "invisible" : "text-white"
            }`}
          >
            {label}
          </span>
          <span
            className={`col-start-1 row-start-1 ${
              showConfirm ? "text-[#e74c3c]" : "invisible"
            }`}
            aria-hidden={!showConfirm}
          >
            {confirmLabel}
          </span>
        </span>
      ) : (
        label
      )}
    </button>
  );
}
