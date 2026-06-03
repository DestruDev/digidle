import type { GameModeId } from "@/lib/game-modes";

export type HowToPlayVariant = GameModeId | "home";

type HowToPlayContentProps = {
  variant: HowToPlayVariant;
};

export function HowToPlayContent({ variant }: HowToPlayContentProps) {
  if (variant === "classic") {
    return (
      <div className="space-y-4">
        <p>
          Each day there is one Digimon to guess in{" "}
          <span className="font-bold text-white">Classic</span> mode. Type a
          name and submit your guess.
        </p>
        <p>
          After each guess, colored hints show how close you are—name, stage,
          attribute, type, personality, and traits. Wrong stage guesses may show
          an arrow if the answer is higher or lower in the evolution line.
        </p>
        <p>
          Bonus clues unlock as you play: signature move at 6 tries, description
          at 8, and first letter at 15. Tap a clue to reveal it.
        </p>
        <p>
          Find today&apos;s Digimon in as few guesses as you can. A new puzzle
          arrives at midnight Mountain Time (MDT).
        </p>
      </div>
    );
  }

  if (variant === "digivolutionpath") {
    return (
      <div className="space-y-4">
        <p>
          Each day there is one mystery Digimon hidden in the{" "}
          <span className="font-bold text-white">Digivolution Path</span> tree.
          Type a name and submit your guess.
        </p>
        <p>
          The tree shows evolution lines above and below the mystery node. Each
          guess is placed on the tree; row colors tell you if that Digimon is
          the answer or how it relates to the target line.
        </p>
        <p>
          Bonus clues unlock on the tree: silhouette at 8 tries and first letter
          at 15. Toggle them on the mystery node when unlocked.
        </p>
        <p>
          Guess the Digimon in the tree in as few tries as you can. A new puzzle
          arrives at midnight Mountain Time (MDT).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p>
        Each day there is one Digimon to guess per mode. Pick a game below the
        logo, then type a name and submit your guess.
      </p>
      <p>
        <span className="font-bold text-white">Classic</span> gives field-by-field
        clues on every guess, plus unlockable bonus clues.{" "}
        <span className="font-bold text-white">Digivolution Path</span> shows
        today&apos;s evolution tree and how each guess fits the line.
      </p>
      <p>
        Open <span className="font-bold text-white">How to play</span> while
        playing a mode for rules specific to that page. Stats show how everyone
        is doing today for the current mode.
      </p>
    </div>
  );
}
