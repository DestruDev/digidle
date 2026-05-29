"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useGameSettings } from "@/components/game-settings-provider";
import type { GuessResult, StageHint } from "@/lib/classic-game";
import {
  getClassicFeedbackColors,
  type ClassicFeedbackTone,
} from "@/lib/classic-feedback-colors";
import {
  getTraitsWithoutType,
  hasPartialTraitsMatch,
  type Digimon,
} from "@/lib/digimon";
import {
  guessCellTextClass,
  guessHeaderTextClass,
  guessTraitsCellTextClass,
  guessTraitsLineClass,
} from "@/lib/guess-text-size";

const GUESS_GRID_COLS = "grid-cols-6";

function ColumnHeader({ children }: { children: ReactNode }) {
  return (
    <div
      className={`flex min-h-[1.75rem] min-w-0 items-center justify-center overflow-hidden px-0.5 text-center font-bold uppercase leading-[1.1] tracking-normal text-foreground [overflow-wrap:anywhere] sm:min-h-[2rem] ${guessHeaderTextClass()}`}
    >
      {children}
    </div>
  );
}

function FeedbackText({ value }: { value: string }) {
  return <span className={guessCellTextClass(value)}>{value}</span>;
}

const SEVEN_GREAT_DEMON_LORDS_TRAIT = "Seven Great Demon Lords";

function TraitLine({
  trait,
  showTrailingComma,
}: {
  trait: string;
  showTrailingComma: boolean;
}) {
  const lineClass = guessTraitsLineClass();
  const comma = showTrailingComma ? "," : "";

  if (trait === SEVEN_GREAT_DEMON_LORDS_TRAIT) {
    return (
      <span className="flex flex-col items-center leading-[1.15]">
        <span className={lineClass}>Seven Great-</span>
        <span className={lineClass}>
          Demon Lords{comma}
        </span>
      </span>
    );
  }

  return (
    <span className={lineClass}>
      {trait}
      {comma}
    </span>
  );
}

function TraitsFeedbackText({ digimon }: { digimon: Digimon }) {
  const traits = getTraitsWithoutType(digimon);

  if (traits.length === 0) {
    return <span className={guessTraitsCellTextClass()}>—</span>;
  }

  return (
    <span className="flex w-full min-w-0 flex-col items-center px-1 leading-[1.15]">
      {traits.map((trait, index) => (
        <TraitLine
          key={trait}
          trait={trait}
          showTrailingComma={index < traits.length - 1}
        />
      ))}
    </span>
  );
}

function StageDirectionArrow({ direction }: { direction: StageHint }) {
  return (
    <Image
      src="/images/arrows/arrow-icon.png"
      alt=""
      width={48}
      height={48}
      aria-hidden
      className={`pointer-events-none absolute left-1/2 top-1/2 h-[90%] w-[90%] -translate-x-1/2 -translate-y-1/2 object-contain opacity-40 ${
        direction === "lower" ? "rotate-180" : ""
      }`}
    />
  );
}

function feedbackTone(match: boolean, partial: boolean): ClassicFeedbackTone {
  if (match) return "match";
  if (partial) return "partial";
  return "miss";
}

function FeedbackCell({
  backgroundColor,
  children,
  variant = "text",
  stageHint = null,
}: {
  backgroundColor: string;
  children: ReactNode;
  variant?: "image" | "text";
  stageHint?: StageHint | null;
}) {
  const isImage = variant === "image";
  return (
    <div
      className={`relative aspect-square min-w-0 overflow-hidden font-bold text-white ${
        isImage
          ? ""
          : "flex min-w-0 items-center justify-center p-0.5 text-center"
      }`}
      style={{ backgroundColor }}
    >
      {stageHint ? <StageDirectionArrow direction={stageHint} /> : null}
      {isImage ? (
        children
      ) : (
        <div className="relative z-10 min-w-0">{children}</div>
      )}
    </div>
  );
}

export function ClassicGuessResults({
  guesses,
  answer,
}: {
  guesses: GuessResult[];
  answer: Digimon;
}) {
  const { settings } = useGameSettings();
  const colors = getClassicFeedbackColors(settings.colorBlindMode);

  const cellColor = (match: boolean, partial = false) =>
    colors[feedbackTone(match, partial)];

  if (guesses.length === 0) return null;

  return (
    <div className="mt-8 w-full min-w-0 self-stretch">
      <div className={`grid ${GUESS_GRID_COLS} gap-1`}>
        <ColumnHeader>Digimon</ColumnHeader>
        <ColumnHeader>Generation</ColumnHeader>
        <ColumnHeader>Attribute</ColumnHeader>
        <ColumnHeader>Type</ColumnHeader>
        <ColumnHeader>Base Personality</ColumnHeader>
        <ColumnHeader>Traits</ColumnHeader>
      </div>
      <hr className="my-1.5 border-foreground/30" />

      <div className="flex flex-col gap-1">
        {guesses.map((result, index) => (
          <div key={`${result.guess.id}-${index}`} className={`grid ${GUESS_GRID_COLS} gap-1`}>
              <FeedbackCell
                backgroundColor={cellColor(result.correct.name)}
                variant="image"
              >
                <Image
                  src={result.guess.image}
                  alt={result.guess.name}
                  fill
                  sizes="(max-width: 576px) 20vw, 115px"
                  className="relative z-10 object-cover"
                />
              </FeedbackCell>
              <FeedbackCell
                backgroundColor={cellColor(result.correct.stage)}
                stageHint={result.correct.stage ? null : result.stageHint}
              >
                <FeedbackText value={result.guess.stage} />
              </FeedbackCell>
              <FeedbackCell backgroundColor={cellColor(result.correct.attribute)}>
                <FeedbackText value={result.guess.attribute} />
              </FeedbackCell>
              <FeedbackCell backgroundColor={cellColor(result.correct.type)}>
                <FeedbackText value={result.guess.type} />
              </FeedbackCell>
              <FeedbackCell
                backgroundColor={cellColor(result.correct.personality)}
              >
                <FeedbackText value={result.guess.personality} />
              </FeedbackCell>
              <FeedbackCell
                backgroundColor={cellColor(
                  result.correct.traitsWithoutType,
                  !result.correct.traitsWithoutType &&
                    hasPartialTraitsMatch(result.guess, answer),
                )}
              >
                <TraitsFeedbackText digimon={result.guess} />
              </FeedbackCell>
          </div>
        ))}
      </div>
    </div>
  );
}
