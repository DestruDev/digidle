import Image from "next/image";
import type { ReactNode } from "react";
import type { GuessResult } from "@/lib/classic-game";
import { guessCellTextClass, guessHeaderTextClass } from "@/lib/guess-text-size";

const GUESS_GRID_COLS = "grid-cols-5";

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

function FeedbackCell({
  match,
  children,
  variant = "text",
}: {
  match: boolean;
  children: ReactNode;
  variant?: "image" | "text";
}) {
  return (
    <div
      className={`flex aspect-square min-w-0 items-center justify-center overflow-hidden font-bold text-white ${
        match ? "bg-[#3d9c46]" : "bg-[#b83a3a]"
      } ${variant === "image" ? "p-1" : "flex min-w-0 items-center justify-center p-0.5 text-center"}`}
    >
      {children}
    </div>
  );
}

export function ClassicGuessResults({ guesses }: { guesses: GuessResult[] }) {
  if (guesses.length === 0) return null;

  return (
    <div className="mt-8 w-full min-w-0 self-stretch">
      <div className={`grid ${GUESS_GRID_COLS} gap-1`}>
        <ColumnHeader>Digimon</ColumnHeader>
        <ColumnHeader>Generation</ColumnHeader>
        <ColumnHeader>Attribute</ColumnHeader>
        <ColumnHeader>Type</ColumnHeader>
        <ColumnHeader>Base Personality</ColumnHeader>
      </div>
      <hr className="my-1.5 border-foreground/30" />

      <div className="flex flex-col gap-1">
        {guesses.map((result, index) => (
          <div
            key={`${result.guess.id}-${index}`}
            className={`grid ${GUESS_GRID_COLS} gap-1`}
          >
            <FeedbackCell match={result.correct.name} variant="image">
              <Image
                src={result.guess.image}
                alt={result.guess.name}
                width={64}
                height={64}
                className="h-full w-full object-contain"
              />
            </FeedbackCell>
            <FeedbackCell match={result.correct.stage}>
              <FeedbackText value={result.guess.stage} />
            </FeedbackCell>
            <FeedbackCell match={result.correct.attribute}>
              <FeedbackText value={result.guess.attribute} />
            </FeedbackCell>
            <FeedbackCell match={result.correct.type}>
              <FeedbackText value={result.guess.type} />
            </FeedbackCell>
            <FeedbackCell match={result.correct.personality}>
              <FeedbackText value={result.guess.personality} />
            </FeedbackCell>
          </div>
        ))}
      </div>
    </div>
  );
}
