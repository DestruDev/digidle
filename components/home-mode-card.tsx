"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const SKEW_TAN = Math.tan((9 * Math.PI) / 180);

function getCardPoints(width: number, height: number) {
  const slant = height * SKEW_TAN;
  const topRight = Math.max(0, width - slant);
  return `0,0 ${topRight},0 ${width},${height} 0,${height}`;
}

function getCardClipPath(width: number, height: number) {
  const slant = height * SKEW_TAN;
  const topRight = Math.max(0, width - slant);
  return `polygon(0 0, ${topRight}px 0, ${width}px ${height}px, 0 ${height}px)`;
}

type HomeModeCardProps = {
  href: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
};

export function HomeModeCard({
  href,
  title,
  subtitle,
  icon,
}: HomeModeCardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const node = wrapRef.current;
    if (!node) return;

    const update = () => {
      const { width, height } = node.getBoundingClientRect();
      setSize({ w: width, h: height });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const points =
    size.w > 0 && size.h > 0 ? getCardPoints(size.w, size.h) : undefined;
  const clipPath =
    size.w > 0 && size.h > 0 ? getCardClipPath(size.w, size.h) : undefined;
  const shapedStyle = clipPath ? { clipPath } : undefined;

  return (
    <Link
      href={href}
      className="group relative mx-auto block w-[92%] max-w-[24rem] outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.03] active:scale-[1.01] focus-visible:ring-2 focus-visible:ring-[#ffcb05] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:max-w-[26rem]"
    >
      <div
        ref={wrapRef}
        className="home-mode-card-wrap relative min-h-[4rem] sm:min-h-[4.5rem]"
      >
        <div
          className="home-mode-card absolute inset-0 transition-[filter] duration-200 drop-shadow-[0_4px_0_rgba(0,0,0,0.6)] group-active:drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]"
          style={shapedStyle}
        />

        {points ? (
          <svg
            className="pointer-events-none absolute inset-0 z-[1] h-full w-full text-[#c9a86a]/75 transition-colors duration-200 group-hover:text-[#ffcb05]"
            viewBox={`0 0 ${size.w} ${size.h}`}
            aria-hidden
          >
            <polygon
              points={points}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            />
          </svg>
        ) : null}

        <span className="absolute left-0 top-1/2 z-10 flex h-[5.25rem] w-[5.25rem] -translate-x-[42%] -translate-y-1/2 items-center justify-center rounded-full border border-[#ffcb05]/55 bg-[#141414] shadow-[inset_0_0_0_1px_rgba(255,203,5,0.15)] sm:h-[5.75rem] sm:w-[5.75rem]">
          {icon}
        </span>

        <div className="relative z-10 flex min-h-[4rem] items-center gap-3.5 py-4 pl-[4.75rem] pr-5 sm:min-h-[4.5rem] sm:gap-4 sm:py-4 sm:pl-[5.15rem] sm:pr-6">
          <div className="min-w-0 flex-1 -translate-x-1 text-left">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-white sm:text-base">
              {title}
            </p>
            <p className="mt-2 text-[11px] leading-snug text-white sm:text-xs">
              {subtitle}
            </p>
          </div>

          <span
            className="shrink-0 -translate-x-1 pr-0.5 text-4xl font-bold leading-none text-[#ffcb05] transition-[transform,color] duration-200 group-hover:scale-125 group-hover:text-[#ffb347] sm:text-5xl"
            aria-hidden
          >
            ›
          </span>
        </div>
      </div>
    </Link>
  );
}
