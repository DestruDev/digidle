import type { ReactNode } from "react";
import type { GameModeId } from "@/lib/game-modes";
import {
  HOW_TO_PLAY_ATTRIBUTES,
  HOW_TO_PLAY_GENERATIONS,
  HOW_TO_PLAY_PERSONALITIES,
  HOW_TO_PLAY_TRAITS,
  HOW_TO_PLAY_TYPES,
} from "@/lib/how-to-play-elements";

export type HowToPlayVariant = GameModeId | "home";

type HowToPlayContentProps = {
  variant: HowToPlayVariant;
};

function HowToPlaySection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h3 className="border-b border-white/15 pb-1 text-xs font-bold uppercase tracking-wide text-[#ffcb05]">
        {title}
      </h3>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function ElementGroup({ label, values }: { label: string; values: string[] }) {
  return (
    <div>
      <p className="font-bold text-white">{label}</p>
      <div className="mt-1 max-h-28 overflow-y-auto rounded border border-white/10 bg-black/20 px-2 py-1.5 text-[10px] leading-relaxed text-white/75 sm:text-[11px]">
        {values.join(", ")}
      </div>
    </div>
  );
}

function ClassicElementsSection() {
  return (
    <HowToPlaySection title="Elements">
      <p className="text-white/75">
        Each guess is compared across these Digimon fields. Values below are
        every option that can appear in Classic mode.
      </p>
      <div className="space-y-3">
        <ElementGroup label="Generation" values={HOW_TO_PLAY_GENERATIONS} />
        <ElementGroup label="Attribute" values={HOW_TO_PLAY_ATTRIBUTES} />
        <ElementGroup label="Type" values={HOW_TO_PLAY_TYPES} />
        <ElementGroup
          label="Base Personality"
          values={HOW_TO_PLAY_PERSONALITIES}
        />
        <ElementGroup label="Traits" values={HOW_TO_PLAY_TRAITS} />
      </div>
    </HowToPlaySection>
  );
}

function ClassicColorHints() {
  return (
    <ul className="list-disc space-y-1.5 pl-4 text-white/75">
      <li>
        <span className="font-bold text-[#3d9c46]">Green</span> means that
        element matches the answer exactly.
      </li>
      <li>
        <span className="font-bold text-[#e07b39]">Orange</span> means a
        partial match—for example, one shared trait when the full trait list
        does not match.
      </li>
      <li>
        <span className="font-bold text-[#b83a3a]">Red</span> means your guess
        and the answer share nothing for that element.
      </li>
      <li>
        On <span className="font-bold text-white">Generation</span>, arrows can
        appear when the stage is wrong, pointing up if the answer evolves
        further along the line or down if it sits earlier.
      </li>
    </ul>
  );
}

function DigipathColorHints() {
  return (
    <ul className="list-disc space-y-1.5 pl-4 text-white/75">
      <li>
        <span className="font-bold text-[#3d9c46]">Green</span> means you found
        the mystery Digimon.
      </li>
      <li>
        <span className="font-bold text-[#b83a3a]">Red</span> means that guess
        is incorrect.
      </li>
      <li>
        <span className="font-bold text-[#e6b800]">Yellow</span> means a
        different Digimon with the exact same{" "}
        <span className="font-bold text-white">evolves from</span> and{" "}
        <span className="font-bold text-white">evolves to</span> lists as the
        answer.
      </li>
    </ul>
  );
}

function DigipathTreeSection() {
  return (
    <HowToPlaySection title="The tree">
      <p className="text-white/75">
        The panel shows today&apos;s evolution lines around a hidden mystery
        Digimon.
      </p>
      <ul className="list-disc space-y-1.5 pl-4 text-white/75">
        <li>
          <span className="font-bold text-white">Above</span> the mystery node
          are Digimon it can evolve into.
        </li>
        <li>
          <span className="font-bold text-white">Below</span> are Digimon it can
          evolve from.
        </li>
      </ul>
    </HowToPlaySection>
  );
}

export function HowToPlayContent({ variant }: HowToPlayContentProps) {
  if (variant === "classic") {
    return (
      <div className="space-y-5">
        <HowToPlaySection title="How to play">
          <p>
            One Digimon is chosen each day in{" "}
            <span className="font-bold text-white">Classic</span> mode. Enter a
            name and submit guesses until you land on the answer.
          </p>
          <p>
            Every guess fills in a row of feedback across Digimon, Generation,
            Attribute, Type, Base Personality, and Traits. Use those hints to
            narrow the field.
          </p>
          <ClassicColorHints />
          <p className="text-white/75">
            Solve the puzzle in as few guesses as possible. A new challenge
            unlocks at midnight Mountain Time (MDT).
          </p>
        </HowToPlaySection>

        <HowToPlaySection title="Clues">
          <p className="text-white/75">
            Extra hints unlock as you keep guessing. Tap a clue to show it.
          </p>
          <ul className="list-disc space-y-1 pl-4 text-white/75">
            <li>
              <span className="font-bold text-white">Signature Move Hint</span>
            </li>
            <li>
              <span className="font-bold text-white">Description Hint</span>
            </li>
            <li>
              <span className="font-bold text-white">First Letter Hint</span>
            </li>
          </ul>
        </HowToPlaySection>

        <ClassicElementsSection />
      </div>
    );
  }

  if (variant === "digivolutionpath") {
    return (
      <div className="space-y-5">
        <HowToPlaySection title="How to play">
          <p>
            Each day, one Digimon is hidden in the{" "}
            <span className="font-bold text-white">Digivolution Path</span>{" "}
            tree. Type a name and submit guesses until you find it.
          </p>
          <p className="text-white/75">
            Every guess becomes a colored result card showing whether it was
            right, wrong, or shares the answer&apos;s evolution lists.
          </p>
          <DigipathColorHints />
          <p className="text-white/75">
            Solve it in as few guesses as you can. A new tree arrives at
            midnight Mountain Time (MDT).
          </p>
        </HowToPlaySection>

        <DigipathTreeSection />

        <HowToPlaySection title="Clues">
          <p className="text-white/75">
            Bonus clues unlock on the mystery node. Toggle them on when they
            become available.
          </p>
          <ul className="list-disc space-y-1 pl-4 text-white/75">
            <li>
              <span className="font-bold text-white">Silhouette Hint</span>
            </li>
            <li>
              <span className="font-bold text-white">First Letter Hint</span>
            </li>
          </ul>
        </HowToPlaySection>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p>
        A new Digimon puzzle is waiting in each mode every day. Pick{" "}
        <span className="font-bold text-white">Classic</span> or{" "}
        <span className="font-bold text-white">Digivolution Path</span> below
        the logo, then start guessing.
      </p>
      <p className="text-white/75">
        Open <span className="font-bold text-white">How to Play</span> on a mode
        page for rules, clues, and feedback specific to that game.
      </p>
    </div>
  );
}
