"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { GuessDigimonPortrait } from "@/components/guess-digimon-portrait";
import { useGameSettings, useTranslations } from "@/components/game-settings-provider";
import type { GuessResult, StageHint } from "@/lib/classic-game";
import {
  getSevenGreatDemonLordsSplit,
  SEVEN_GREAT_DEMON_LORDS_TRAIT,
  translateGameValue,
} from "@/lib/game-values-i18n";
import {
  getFeedbackBackgroundColor,
  type ClassicFeedbackTone,
} from "@/lib/classic-feedback-colors";
import {
  getTraitsWithoutType,
  hasPartialTraitsMatch,
  type Digimon,
} from "@/lib/digimon";
import {
  ELEMENT_ICON_SRC,
  elementsFeedbackTone,
  getDigimonElements,
  NONE_ELEMENT_ICON_SRC,
} from "@/lib/digimon-elements";
import {
  guessCellTextClass,
  guessHeaderTextClass,
  guessPersonalityCellTextClass,
  guessTraitsCellTextClass,
  guessTraitsLineClass,
} from "@/lib/guess-text-size";

const GUESS_GRID_COLS = "grid-cols-7";
const INSTANT_REVEAL_COLUMNS = 2;
const REVEAL_STEP_MS = 450;
const TOTAL_COLUMNS = 7;

const HIDDEN_CELL_CLASS =
  "relative aspect-square min-w-0 overflow-hidden bg-transparent";

/** Digimon portrait cell — no correct/incorrect color cue. */
const DIGIMON_CELL_BACKGROUND = "#2b2b2b";

function ColumnHeader({ children }: { children: ReactNode }) {
  return (
    <div
      className={`flex min-h-[1.75rem] min-w-0 items-center justify-center overflow-hidden px-0.5 text-center font-bold uppercase leading-[1.1] tracking-normal text-white [overflow-wrap:anywhere] sm:min-h-[2rem] ${guessHeaderTextClass()}`}
    >
      {children}
    </div>
  );
}

function FeedbackText({
  value,
  locale,
  compactLongPersonality = false,
}: {
  value: string;
  locale: "en" | "es";
  compactLongPersonality?: boolean;
}) {
  const displayValue = translateGameValue(locale, value);
  return (
    <span
      className={
        compactLongPersonality
          ? guessPersonalityCellTextClass(displayValue)
          : guessCellTextClass(displayValue)
      }
    >
      {displayValue}
    </span>
  );
}

function TraitLine({
  trait,
  showTrailingComma,
  locale,
}: {
  trait: string;
  showTrailingComma: boolean;
  locale: "en" | "es";
}) {
  const lineClass = guessTraitsLineClass();
  const comma = showTrailingComma ? "," : "";

  if (trait === SEVEN_GREAT_DEMON_LORDS_TRAIT) {
    const [lineOne, lineTwo] = getSevenGreatDemonLordsSplit(locale);
    return (
      <span className="flex flex-col items-center leading-[1.15]">
        <span className={lineClass}>{lineOne}</span>
        <span className={lineClass}>
          {lineTwo}
          {comma}
        </span>
      </span>
    );
  }

  const displayTrait = translateGameValue(locale, trait);
  return (
    <span className={lineClass}>
      {displayTrait}
      {comma}
    </span>
  );
}

function ElementsFeedbackIcons({
  digimon,
  locale,
}: {
  digimon: Digimon;
  locale: "en" | "es";
}) {
  const elements = getDigimonElements(digimon);
  const label =
    elements.length === 0
      ? "None"
      : elements.map((element) => translateGameValue(locale, element)).join(", ");

  const overlayClass =
    "pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-[#2b2b2b]/70 px-0.5 py-0.5 text-center text-[8px] font-bold leading-tight text-white opacity-0 shadow-[0_-2px_6px_rgba(0,0,0,0.35)] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 [overflow-wrap:anywhere] sm:text-[10px]";

  if (elements.length === 0) {
    return (
      <span
        className="group relative flex h-full w-full items-center justify-center"
        aria-label={label}
      >
        <Image
          src={NONE_ELEMENT_ICON_SRC}
          alt=""
          width={40}
          height={40}
          aria-hidden
          className="relative z-10 h-[58%] w-[58%] object-contain"
        />
        <span aria-hidden className={overlayClass}>
          {label}
        </span>
      </span>
    );
  }

  return (
    <div
      className="group relative z-10 flex h-full w-full flex-wrap items-center justify-center gap-0.5 p-1"
      aria-label={label}
    >
      {elements.map((element) => (
        <Image
          key={element}
          src={ELEMENT_ICON_SRC[element]}
          alt=""
          width={32}
          height={32}
          aria-hidden
          className={`object-contain ${
            elements.length === 1
              ? "h-[58%] w-[58%]"
              : elements.length === 2
                ? "h-[42%] w-[42%]"
                : "h-[38%] w-[38%]"
          }`}
        />
      ))}
      <span aria-hidden className={overlayClass}>
        {label}
      </span>
    </div>
  );
}

function TraitsFeedbackText({
  digimon,
  locale,
}: {
  digimon: Digimon;
  locale: "en" | "es";
}) {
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
          locale={locale}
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

function HiddenFeedbackCell() {
  return <div className={HIDDEN_CELL_CLASS} aria-hidden />;
}

function FeedbackCell({
  backgroundColor,
  children,
  variant = "text",
  stageHint = null,
  revealed = true,
}: {
  backgroundColor: string;
  children: ReactNode;
  variant?: "image" | "text";
  stageHint?: StageHint | null;
  revealed?: boolean;
}) {
  if (!revealed) {
    return <HiddenFeedbackCell />;
  }

  const isImage = variant === "image";
  return (
    <div
      className={`relative aspect-square min-w-0 overflow-hidden font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_0_rgba(0,0,0,0.55),0_8px_16px_rgba(0,0,0,0.28)] transition-opacity duration-300 ${
        isImage
          ? ""
          : "flex min-w-0 items-center justify-center p-0.5 text-center"
      }`}
      style={{ backgroundColor }}
    >
      {stageHint ? <StageDirectionArrow direction={stageHint} /> : null}
      {isImage ? (
        <div className="relative z-10 flex h-full w-full items-center justify-center">
          {children}
        </div>
      ) : (
        <div className="relative z-10 min-w-0">{children}</div>
      )}
    </div>
  );
}

function ClassicGuessRow({
  result,
  answer,
  animateReveal,
  colorBlindMode,
  onRevealComplete,
}: {
  result: GuessResult;
  answer: Digimon;
  animateReveal: boolean;
  colorBlindMode: boolean;
  onRevealComplete?: () => void;
}) {
  const { settings } = useGameSettings();
  const locale = settings.language;
  const [revealedColumns, setRevealedColumns] = useState(
    animateReveal ? INSTANT_REVEAL_COLUMNS : TOTAL_COLUMNS,
  );
  const revealCompleteFiredRef = useRef(false);

  useEffect(() => {
    revealCompleteFiredRef.current = false;
  }, [result.guess.id]);

  useEffect(() => {
    if (!animateReveal) {
      setRevealedColumns(TOTAL_COLUMNS);
      return;
    }

    setRevealedColumns(INSTANT_REVEAL_COLUMNS);
  }, [animateReveal, result.guess.id]);

  useEffect(() => {
    if (!animateReveal || revealedColumns >= TOTAL_COLUMNS) return;

    const timeoutId = window.setTimeout(() => {
      setRevealedColumns((count) => count + 1);
    }, REVEAL_STEP_MS);

    return () => window.clearTimeout(timeoutId);
  }, [animateReveal, revealedColumns]);

  useEffect(() => {
    if (
      !animateReveal ||
      revealedColumns < TOTAL_COLUMNS ||
      revealCompleteFiredRef.current
    ) {
      return;
    }

    revealCompleteFiredRef.current = true;
    onRevealComplete?.();
  }, [animateReveal, revealedColumns, onRevealComplete]);

  const cellColor = (match: boolean, partial = false) =>
    getFeedbackBackgroundColor(
      feedbackTone(match, partial),
      colorBlindMode,
    );

  const isRevealed = (columnIndex: number) =>
    revealedColumns > columnIndex;

  return (
    <div className={`grid ${GUESS_GRID_COLS} gap-1`}>
      <FeedbackCell
        backgroundColor={DIGIMON_CELL_BACKGROUND}
        variant="image"
        revealed={isRevealed(0)}
      >
        <GuessDigimonPortrait
          digimon={result.guess}
          sizes="(max-width: 576px) 20vw, 115px"
          className="relative z-10 object-cover"
        />
      </FeedbackCell>
      <FeedbackCell
        backgroundColor={cellColor(result.correct.stage)}
        stageHint={result.correct.stage ? null : result.stageHint}
        revealed={isRevealed(1)}
      >
        <FeedbackText value={result.guess.stage} locale={locale} />
      </FeedbackCell>
      <FeedbackCell
        backgroundColor={cellColor(result.correct.attribute)}
        revealed={isRevealed(2)}
      >
        <FeedbackText value={result.guess.attribute} locale={locale} />
      </FeedbackCell>
      <FeedbackCell
        backgroundColor={getFeedbackBackgroundColor(
          elementsFeedbackTone(result.guess, answer),
          colorBlindMode,
        )}
        variant="image"
        revealed={isRevealed(3)}
      >
        <ElementsFeedbackIcons digimon={result.guess} locale={locale} />
      </FeedbackCell>
      <FeedbackCell
        backgroundColor={cellColor(result.correct.type)}
        revealed={isRevealed(4)}
      >
        <FeedbackText value={result.guess.type} locale={locale} />
      </FeedbackCell>
      <FeedbackCell
        backgroundColor={cellColor(result.correct.personality)}
        revealed={isRevealed(5)}
      >
        <FeedbackText
          value={result.guess.personality}
          locale={locale}
          compactLongPersonality
        />
      </FeedbackCell>
      <FeedbackCell
        backgroundColor={cellColor(
          result.correct.traitsWithoutType,
          !result.correct.traitsWithoutType &&
            hasPartialTraitsMatch(result.guess, answer),
        )}
        revealed={isRevealed(6)}
      >
        <TraitsFeedbackText digimon={result.guess} locale={locale} />
      </FeedbackCell>
    </div>
  );
}

export function ClassicGuessResults({
  guesses,
  answer,
  revealGuessId = null,
  onRevealComplete,
}: {
  guesses: GuessResult[];
  answer: Digimon;
  revealGuessId?: number | null;
  onRevealComplete?: (correct: boolean) => void;
}) {
  const { settings } = useGameSettings();
  const t = useTranslations();

  if (guesses.length === 0) return null;

  return (
    <div className="mt-8 w-full min-w-0 self-stretch">
      <div className={`grid ${GUESS_GRID_COLS} gap-1`}>
        <ColumnHeader>{t.columns.digimon}</ColumnHeader>
        <ColumnHeader>{t.columns.generation}</ColumnHeader>
        <ColumnHeader>{t.columns.attribute}</ColumnHeader>
        <ColumnHeader>{t.columns.elements}</ColumnHeader>
        <ColumnHeader>{t.columns.type}</ColumnHeader>
        <ColumnHeader>{t.columns.basePersonality}</ColumnHeader>
        <ColumnHeader>{t.columns.traits}</ColumnHeader>
      </div>
      <hr className="my-1.5 border-foreground/30" />

      <div className="flex flex-col gap-1">
        {guesses.map((result, index) => (
          <ClassicGuessRow
            key={`${result.guess.id}-${index}`}
            result={result}
            answer={answer}
            animateReveal={
              index === 0 && result.guess.id === revealGuessId
            }
            colorBlindMode={settings.colorBlindMode}
            onRevealComplete={
              index === 0 && result.guess.id === revealGuessId
                ? () => onRevealComplete?.(result.correct.name)
                : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}
