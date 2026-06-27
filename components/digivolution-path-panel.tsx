"use client";

import { DigimonPortrait } from "@/components/digimon-portrait";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { findDigimonByName } from "@/lib/classic-game";
import { getDigivolutionPathDisplayNeighbors } from "@/lib/digivolution-path-game";
import { isDigivolutionPathSilhouetteUnlocked } from "@/lib/digivolution-path-clues";
import { getDigimonSilhouetteImage } from "@/lib/digimon-silhouette";
import { DigivolutionPathCluePanel } from "@/components/digivolution-path-clue-panel";
import { GamePanelActions } from "@/components/game-panel-actions";
import { useTranslations } from "@/components/game-settings-provider";
import type { Digimon } from "@/lib/digimon";

type DigivolutionPathPanelProps = {
  evolvesFrom: string[];
  evolvesTo: string[];
  answer: Digimon;
  won: boolean;
  guessCount: number;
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
const NODE_IMAGE_DROP_SHADOW =
  "[filter:drop-shadow(0_2px_8px_rgba(255,200,0,0.4))]";
const NODE_NAME_BUBBLE =
  "relative z-20 max-w-[5.5rem] rounded-full border border-white/15 bg-[#232323] px-2 py-0.5 text-center text-[8px] font-bold leading-tight text-white/90 shadow-[0_1px_0_rgba(0,0,0,0.35)] sm:max-w-[6rem] sm:text-[9px]";
const MYSTERY_NAME_BUBBLE =
  "relative z-20 max-w-[6.5rem] rounded-full border border-[#3d9c46]/50 bg-[#232323] px-2.5 py-0.5 text-center text-[9px] font-bold leading-tight text-[#ffcb05] sm:text-[10px]";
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
            className={`object-cover object-center ${NODE_IMAGE_DROP_SHADOW}`}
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
  return (
    <div className="relative isolate flex flex-col items-center gap-1">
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
      {won ? (
        <span className={MYSTERY_NAME_BUBBLE}>{answer.name}</span>
      ) : null}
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
}: DigivolutionPathPanelProps) {
  const t = useTranslations();
  const [silhouetteActive, setSilhouetteActive] = useState(false);
  const [firstLetterActive, setFirstLetterActive] = useState(false);
  const silhouetteUnlocked = isDigivolutionPathSilhouetteUnlocked(guessCount);
  const showSilhouetteOnTree = !won && silhouetteUnlocked && silhouetteActive;

  useEffect(() => {
    setSilhouetteActive(false);
    setFirstLetterActive(false);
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
      <GamePanelActions mode="digivolutionpath" />
      <DigivolutionPathCluePanel
        answer={answer}
        guessCount={guessCount}
        silhouetteActive={silhouetteActive}
        onSilhouetteToggle={() => setSilhouetteActive((current) => !current)}
        firstLetterActive={firstLetterActive}
        onFirstLetterToggle={() => setFirstLetterActive((current) => !current)}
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
