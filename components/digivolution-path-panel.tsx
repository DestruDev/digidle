"use client";

import { DigimonPortrait } from "@/components/digimon-portrait";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { findDigimonByName } from "@/lib/classic-game";
import { getDigivolutionPathDisplayNeighbors } from "@/lib/digivolution-path-game";
import { isDigivolutionPathSilhouetteUnlocked } from "@/lib/digivolution-path-clues";
import { getDigimonSilhouetteImage } from "@/lib/digimon-silhouette";
import { DigivolutionPathCluePanel } from "@/components/digivolution-path-clue-panel";
import { GamePanelActions } from "@/components/game-panel-actions";
import { useTranslations } from "@/components/game-settings-provider";
import type { Digimon } from "@/lib/digimon";
import type { DigivolutionPathClueId } from "@/lib/digivolution-path-clues";
import type { PlayType } from "@/lib/play-type";
import {
  hasPurchasedUnlimitedHint,
  type UnlimitedEconomy,
} from "@/lib/unlimited-points";

type DigivolutionPathPanelProps = {
  evolvesFrom: string[];
  evolvesTo: string[];
  answer: Digimon;
  won: boolean;
  guessCount: number;
  playType: PlayType;
  unlimitedEconomy?: UnlimitedEconomy | null;
  onPurchaseHint?: (clueId: DigivolutionPathClueId) => void;
};

type PathNode = {
  name: string;
  digimon: Digimon | undefined;
};

function resolvePathNodes(names: string[]): PathNode[] {
  return names.map((name) => ({
    name,
    digimon: findDigimonByName(name),
  }));
}

const NODE_SIZE =
  "relative h-[3.75rem] w-[3.75rem] shrink-0 overflow-hidden rounded-md sm:h-[4.25rem] sm:w-[4.25rem]";

const CONNECTOR_STROKE = "#FFD700";
const CONNECTOR_STROKE_WIDTH = 2;
const NODE_IMAGE_LAYER = "relative z-10";
const NODE_NAME_BUBBLE =
  "relative z-20 max-w-[5.5rem] rounded-full border border-white/15 bg-[#232323] px-2 py-0.5 text-center text-[8px] font-bold leading-tight text-white/90 shadow-[0_1px_0_rgba(0,0,0,0.35)] sm:max-w-[6rem] sm:text-[9px]";
const MYSTERY_NAME_BUBBLE =
  "relative z-20 max-w-[6.5rem] rounded-full border border-[#3d9c46]/50 bg-[#232323] px-2.5 py-0.5 text-center text-[9px] font-bold leading-tight text-[#ffcb05] sm:text-[10px]";

const ENLARGE_BUTTON_CLASS =
  "flex h-4 w-4 shrink-0 items-center justify-center rounded border border-[#c9a86a]/80 bg-[#2b2b2b] shadow-md outline-none transition hover:bg-[#383838] focus-visible:ring-2 focus-visible:ring-[#ffcb05] sm:h-5 sm:w-5";

const SEARCH_ICON_SRC = "/images/other/search-icon.png";

function EnlargedDigimonPreview({
  open,
  onClose,
  src,
  label,
}: {
  open: boolean;
  onClose: () => void;
  src: string;
  label: string;
}) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative aspect-square w-[min(80vw,16rem)] overflow-hidden rounded-md border-2 border-[#c9a86a]/80 bg-[#1a1a1a] shadow-[0_3px_0_rgba(0,0,0,0.4)] sm:w-[min(70vw,18rem)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        <DigimonPortrait
          src={src}
          alt=""
          sizes="288px"
          className="object-contain object-center"
        />
      </div>
    </div>,
    document.body,
  );
}

function gridColsClass(count: number): string {
  if (count <= 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-2";
  if (count === 3) return "grid-cols-3";
  if (count === 4) return "grid-cols-4";
  return "grid-cols-[repeat(var(--path-cols),minmax(0,1fr))]";
}

type ConnectorPath = { d: string };

function PathDigimonNode({
  node,
  tier,
}: {
  node: PathNode;
  tier: "to" | "from";
}) {
  return (
    <div className="relative isolate flex flex-col items-center gap-1">
      <div
        data-path-image
        data-path-tier={tier}
        className={`${NODE_SIZE} ${NODE_IMAGE_LAYER}`}
      >
        {node.digimon ? (
          <DigimonPortrait
            src={node.digimon.image}
            sizes="68px"
            className="object-cover object-center"
            glow
          />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center text-lg font-bold text-white/40"
            aria-hidden
          >
            ?
          </span>
        )}
      </div>
      <span className={NODE_NAME_BUBBLE}>{node.name}</span>
    </div>
  );
}

function MysteryNode({
  answer,
  won,
  showSilhouette,
}: {
  answer: Digimon;
  won: boolean;
  showSilhouette: boolean;
}) {
  const t = useTranslations();
  const [enlargeOpen, setEnlargeOpen] = useState(false);
  const previewSrc = getDigimonSilhouetteImage(answer.image);

  const closeEnlarge = useCallback(() => setEnlargeOpen(false), []);

  useEffect(() => {
    setEnlargeOpen(false);
  }, [answer.id]);

  useEffect(() => {
    if (!showSilhouette) setEnlargeOpen(false);
  }, [showSilhouette]);

  return (
    <div className="relative isolate flex flex-col items-center gap-1">
      <div className="relative w-fit">
        <div
          data-path-image
          data-path-tier="mystery"
          className={`${NODE_SIZE} ${NODE_IMAGE_LAYER} border-2 ${
            won
              ? "border-[#3d9c46] bg-[#1a1a1a]"
              : showSilhouette
                ? "border-[#ffcb05]/80 bg-[#1a1a1a]"
                : "border-[#ffcb05]/80 bg-[#2b2b2b]"
          } shadow-[0_3px_0_rgba(0,0,0,0.4)]`}
        >
          {won ? (
            <DigimonPortrait
              src={answer.image}
              alt={answer.name}
              sizes="68px"
              className="object-cover object-center"
            />
          ) : showSilhouette ? (
            <DigimonPortrait
              src={getDigimonSilhouetteImage(answer.image)}
              sizes="68px"
              className="object-cover object-center"
            />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center font-[family-name:var(--font-logo)] text-2xl font-bold text-[#ffcb05] sm:text-3xl"
              aria-hidden
            >
              ?
            </span>
          )}
        </div>
        {showSilhouette ? (
          <button
            type="button"
            onClick={() => setEnlargeOpen(true)}
            className={`${ENLARGE_BUTTON_CLASS} absolute left-full top-0 -ml-0.5 sm:ml-0`}
            aria-label={t.game.enlargeImage}
          >
            <Image
              src={SEARCH_ICON_SRC}
              alt=""
              width={16}
              height={16}
              aria-hidden
              className="h-2.5 w-2.5 object-contain brightness-0 invert sm:h-3 sm:w-3"
            />
          </button>
        ) : null}
      </div>
      {won ? (
        <span className={MYSTERY_NAME_BUBBLE}>{answer.name}</span>
      ) : null}
      <EnlargedDigimonPreview
        open={enlargeOpen}
        onClose={closeEnlarge}
        src={previewSrc}
        label={t.game.enlargeImage}
      />
    </div>
  );
}

function imageAnchor(
  el: Element,
  treeRect: DOMRect,
  edge: "top" | "bottom",
): { x: number; y: number } {
  const rect = el.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2 - treeRect.left,
    y: (edge === "top" ? rect.top : rect.bottom) - treeRect.top,
  };
}

function branchConnectorPaths(
  parent: { x: number; y: number },
  children: Array<{ x: number; y: number }>,
): ConnectorPath[] {
  if (children.length === 0) return [];
  if (children.length === 1) {
    const child = children[0];
    if (Math.abs(parent.x - child.x) < 1) {
      return [{ d: `M ${parent.x} ${parent.y} L ${parent.x} ${child.y}` }];
    }
    return [{ d: `M ${parent.x} ${parent.y} L ${child.x} ${child.y}` }];
  }

  const xs = children.map((c) => c.x);
  const minX = Math.min(...xs, parent.x);
  const maxX = Math.max(...xs, parent.x);
  const avgChildY =
    children.reduce((sum, c) => sum + c.y, 0) / children.length;
  const barY = parent.y + (avgChildY - parent.y) * 0.5;

  return [
    { d: `M ${parent.x} ${parent.y} L ${parent.x} ${barY}` },
    { d: `M ${minX} ${barY} L ${maxX} ${barY}` },
    ...children.map((c) => ({ d: `M ${c.x} ${barY} L ${c.x} ${c.y}` })),
  ];
}

export function DigivolutionPathPanel({
  evolvesFrom,
  evolvesTo,
  answer,
  won,
  guessCount,
  playType,
  unlimitedEconomy = null,
  onPurchaseHint,
}: DigivolutionPathPanelProps) {
  const t = useTranslations();
  const [silhouetteActive, setSilhouetteActive] = useState(false);
  const silhouetteUnlocked =
    playType === "unlimited" && unlimitedEconomy
      ? hasPurchasedUnlimitedHint(unlimitedEconomy, "silhouette")
      : isDigivolutionPathSilhouetteUnlocked(guessCount);
  const showSilhouetteOnTree = !won && silhouetteUnlocked && silhouetteActive;

  useEffect(() => {
    setSilhouetteActive(false);
  }, [answer.id]);

  const { evolvesFrom: displayEvolvesFrom, evolvesTo: displayEvolvesTo } =
    useMemo(
      () => getDigivolutionPathDisplayNeighbors(evolvesFrom, evolvesTo),
      [evolvesFrom, evolvesTo],
    );
  const fromNodes = useMemo(
    () => resolvePathNodes(displayEvolvesFrom),
    [displayEvolvesFrom],
  );
  const toNodes = useMemo(
    () => resolvePathNodes(displayEvolvesTo),
    [displayEvolvesTo],
  );

  const treeRef = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<ConnectorPath[]>([]);
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });

  const recomputePaths = useCallback(() => {
    const tree = treeRef.current;
    if (!tree) {
      setPaths([]);
      setSvgSize({ width: 0, height: 0 });
      return;
    }

    const treeRect = tree.getBoundingClientRect();
    if (treeRect.width === 0 || treeRect.height === 0) {
      return;
    }

    const mysteryEl = tree.querySelector('[data-path-tier="mystery"]');
    if (!mysteryEl) {
      setPaths([]);
      setSvgSize({ width: treeRect.width, height: treeRect.height });
      return;
    }

    const mysteryTop = imageAnchor(mysteryEl, treeRect, "top");
    const mysteryBottom = imageAnchor(mysteryEl, treeRect, "bottom");

    const toChildren = Array.from(
      tree.querySelectorAll('[data-path-tier="to"]'),
    ).map((el) => imageAnchor(el, treeRect, "bottom"));

    const fromChildren = Array.from(
      tree.querySelectorAll('[data-path-tier="from"]'),
    ).map((el) => imageAnchor(el, treeRect, "top"));

    setSvgSize({ width: treeRect.width, height: treeRect.height });
    setPaths([
      ...branchConnectorPaths(mysteryTop, toChildren),
      ...branchConnectorPaths(mysteryBottom, fromChildren),
    ]);
  }, []);

  useLayoutEffect(() => {
    const raf = window.requestAnimationFrame(recomputePaths);
    const tree = treeRef.current;
    if (!tree) {
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new ResizeObserver(recomputePaths);
    observer.observe(tree);
    for (const el of tree.querySelectorAll("[data-path-image]")) {
      observer.observe(el);
    }
    window.addEventListener("resize", recomputePaths);
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", recomputePaths);
    };
  }, [recomputePaths, toNodes, fromNodes, won, showSilhouetteOnTree]);

  return (
    <section
      className="mb-6 w-full rounded border border-[#c9a86a]/80 bg-[#2b2b2b] px-4 py-5 shadow-lg"
      aria-label={t.game.evolutionPath}
    >
      {/* Info bar */}
      <GamePanelActions mode="digivolutionpath" />
      <DigivolutionPathCluePanel
        answer={answer}
        guessCount={guessCount}
        playType={playType}
        silhouetteActive={silhouetteActive}
        onSilhouetteToggle={() => setSilhouetteActive((current) => !current)}
        unlimitedEconomy={unlimitedEconomy}
        onPurchaseHint={onPurchaseHint}
      />
      <p className="mt-4 text-center text-[11px] leading-relaxed text-white/70 sm:text-xs">
        Guess which Digimon is in this digivolution tree!
      </p>

      <div
        ref={treeRef}
        className="relative mx-auto mt-5 flex w-full max-w-md flex-col items-center gap-5 sm:gap-6"
      >
        <svg
          className="pointer-events-none absolute inset-0 z-0"
          width={svgSize.width}
          height={svgSize.height}
          viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
          aria-hidden
        >
          {paths.map((p, idx) => (
            <path
              // eslint-disable-next-line react/no-array-index-key
              key={idx}
              d={p.d}
              stroke={CONNECTOR_STROKE}
              strokeWidth={CONNECTOR_STROKE_WIDTH}
              fill="none"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          ))}
        </svg>

        <div
          style={
            toNodes.length > 4
              ? ({ ["--path-cols" as string]: toNodes.length } as CSSProperties)
              : undefined
          }
          className={`relative z-10 grid w-full ${gridColsClass(toNodes.length)} items-start justify-items-center gap-2.5 sm:gap-3`}
        >
          {toNodes.map((node) => (
            <div key={node.name} className="flex flex-col items-center">
              <PathDigimonNode node={node} tier="to" />
            </div>
          ))}
        </div>

        <div className="relative z-10">
          <MysteryNode
            answer={answer}
            won={won}
            showSilhouette={showSilhouetteOnTree}
          />
        </div>

        <div
          style={
            fromNodes.length > 4
              ? ({ ["--path-cols" as string]: fromNodes.length } as CSSProperties)
              : undefined
          }
          className={`relative z-10 grid w-full ${gridColsClass(fromNodes.length)} items-start justify-items-center gap-2.5 sm:gap-3`}
        >
          {fromNodes.map((node) => (
            <div key={node.name} className="flex flex-col items-center">
              <PathDigimonNode node={node} tier="from" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
