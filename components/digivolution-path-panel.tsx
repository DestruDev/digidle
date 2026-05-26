"use client";

import Image from "next/image";
import { useMemo } from "react";
import { findDigimonByName } from "@/lib/classic-game";
import type { Digimon } from "@/lib/digimon";

type DigivolutionPathPanelProps = {
  evolvesFrom: string[];
  evolvesTo: string[];
  answer: Digimon;
  won: boolean;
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
  "relative h-[3.75rem] w-[3.75rem] shrink-0 overflow-hidden rounded-md border-2 sm:h-[4.25rem] sm:w-[4.25rem]";

function PathDigimonNode({ node }: { node: PathNode }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`${NODE_SIZE} border-[#2c72b6]/70 bg-[#1a1a1a] shadow-[0_2px_0_rgba(0,0,0,0.35)]`}
      >
        {node.digimon ? (
          <Image
            src={node.digimon.image}
            alt=""
            fill
            sizes="68px"
            className="object-cover"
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
      <span className="max-w-[4.75rem] text-center text-[8px] font-bold leading-tight text-white/90 sm:max-w-[5.25rem] sm:text-[9px]">
        {node.name}
      </span>
    </div>
  );
}

function BranchConnector({ childCount }: { childCount: number }) {
  if (childCount === 0) return null;

  if (childCount === 1) {
    return <div className="h-5 w-0.5 bg-[#c9a86a]/60" aria-hidden />;
  }

  return (
    <div
      className="relative mx-auto h-5 w-full max-w-[min(100%,14rem)]"
      aria-hidden
    >
      <div className="absolute left-1/2 top-0 h-2.5 w-0.5 -translate-x-1/2 bg-[#c9a86a]/60" />
      <div className="absolute top-2.5 left-[12%] right-[12%] h-0.5 bg-[#c9a86a]/60" />
      <div className="absolute top-2.5 left-[12%] h-2.5 w-0.5 bg-[#c9a86a]/60" />
      <div className="absolute top-2.5 right-[12%] h-2.5 w-0.5 bg-[#c9a86a]/60" />
      {childCount > 2 ? (
        <div className="absolute top-2.5 left-1/2 h-2.5 w-0.5 -translate-x-1/2 bg-[#c9a86a]/60" />
      ) : null}
    </div>
  );
}

function MysteryNode({ answer, won }: { answer: Digimon; won: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`${NODE_SIZE} ${
          won
            ? "border-[#3d9c46] bg-[#1a1a1a]"
            : "border-[#ffcb05]/80 bg-[#2b2b2b]"
        } shadow-[0_3px_0_rgba(0,0,0,0.4)]`}
      >
        {won ? (
          <Image
            src={answer.image}
            alt={answer.name}
            fill
            sizes="68px"
            className="object-cover"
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
        <span className="max-w-[6rem] text-center text-[10px] font-bold uppercase tracking-wide text-[#ffcb05] sm:text-xs">
          {answer.name}
        </span>
      ) : null}
    </div>
  );
}

function PathTier({
  label,
  nodes,
  connectorBelow,
}: {
  label: string;
  nodes: PathNode[];
  connectorBelow: boolean;
}) {
  if (nodes.length === 0) return null;

  return (
    <div className="flex w-full flex-col items-center">
      <p className="mb-2 text-[9px] font-bold uppercase tracking-wide text-white/50 sm:text-[10px]">
        {label}
      </p>
      <div className="flex flex-wrap items-end justify-center gap-2.5 sm:gap-3">
        {nodes.map((node) => (
          <PathDigimonNode key={node.name} node={node} />
        ))}
      </div>
      {connectorBelow ? <BranchConnector childCount={nodes.length} /> : null}
    </div>
  );
}

export function DigivolutionPathPanel({
  evolvesFrom,
  evolvesTo,
  answer,
  won,
}: DigivolutionPathPanelProps) {
  const fromNodes = useMemo(
    () => resolvePathNodes(evolvesFrom),
    [evolvesFrom],
  );
  const toNodes = useMemo(() => resolvePathNodes(evolvesTo), [evolvesTo]);

  const hasFrom = fromNodes.length > 0;
  const hasTo = toNodes.length > 0;

  return (
    <section
      className="mb-6 w-full rounded border border-[#c9a86a]/80 bg-[#2b2b2b] px-4 py-5 shadow-lg"
      aria-label="Evolution path for today's answer"
    >
      <p className="text-center text-[11px] leading-relaxed text-white/70 sm:text-xs">
        Guess which Digimon is in this digivolution tree!
      </p>

      <div className="mx-auto mt-5 flex w-full max-w-md flex-col items-center">
        <PathTier
          label="Evolves into"
          nodes={toNodes}
          connectorBelow={hasTo}
        />

        <div className="flex flex-col items-center">
          {!hasTo && hasFrom ? <div className="h-2" aria-hidden /> : null}
          <MysteryNode answer={answer} won={won} />
          {hasFrom ? (
            <div className="h-5 w-0.5 bg-[#c9a86a]/60" aria-hidden />
          ) : null}
        </div>

        <PathTier label="Evolves from" nodes={fromNodes} connectorBelow={false} />
      </div>
    </section>
  );
}
