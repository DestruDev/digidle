"use client";

import type { ReactNode } from "react";
import { useGameSettings, useTranslations } from "@/components/game-settings-provider";
import type { GameModeId } from "@/lib/game-modes";
import { translateGameValues } from "@/lib/game-values-i18n";
import {
  HOW_TO_PLAY_ATTRIBUTES,
  HOW_TO_PLAY_COMBAT_ELEMENTS,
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

function ElementGroup({
  label,
  values,
  locale,
}: {
  label: string;
  values: string[];
  locale: "en" | "es";
}) {
  const displayValues = translateGameValues(locale, values);
  return (
    <div>
      <p className="font-bold text-white">{label}</p>
      <div className="mt-1 max-h-28 overflow-y-auto rounded border border-white/10 bg-black/20 px-2 py-1.5 text-[10px] leading-relaxed text-white/75 sm:text-[11px]">
        {displayValues.join(", ")}
      </div>
    </div>
  );
}

function ClassicElementsSection() {
  const { settings } = useGameSettings();
  const t = useTranslations();
  const locale = settings.language;

  return (
    <HowToPlaySection title={t.howToPlay.elements}>
      <p className="text-white/75">{t.howToPlay.classicElementsIntro}</p>
      <div className="space-y-3">
        <ElementGroup
          label={t.howToPlay.generation}
          values={HOW_TO_PLAY_GENERATIONS}
          locale={locale}
        />
        <ElementGroup
          label={t.howToPlay.attribute}
          values={HOW_TO_PLAY_ATTRIBUTES}
          locale={locale}
        />
        <ElementGroup
          label={t.columns.elements}
          values={HOW_TO_PLAY_COMBAT_ELEMENTS}
          locale={locale}
        />
        <ElementGroup
          label={t.howToPlay.type}
          values={HOW_TO_PLAY_TYPES}
          locale={locale}
        />
        <ElementGroup
          label={t.howToPlay.basePersonality}
          values={HOW_TO_PLAY_PERSONALITIES}
          locale={locale}
        />
        <ElementGroup
          label={t.howToPlay.traits}
          values={HOW_TO_PLAY_TRAITS}
          locale={locale}
        />
      </div>
    </HowToPlaySection>
  );
}

function ClassicColorHints() {
  const t = useTranslations();

  return (
    <ul className="list-disc space-y-1.5 pl-4 text-white/75">
      <li>
        <span className="font-bold text-[#3d9c46]">{t.howToPlay.colors.green}</span>{" "}
        {t.howToPlay.greenExact}
      </li>
      <li>
        <span className="font-bold text-[#e07b39]">{t.howToPlay.colors.orange}</span>{" "}
        {t.howToPlay.orangePartial}
      </li>
      <li>
        <span className="font-bold text-[#b83a3a]">{t.howToPlay.colors.red}</span>{" "}
        {t.howToPlay.redMiss}
      </li>
      <li>
        <span className="font-bold text-[#e6b800]">{t.howToPlay.colors.yellow}</span>{" "}
        {t.howToPlay.elementsYellowPartial}
      </li>
      <li>{t.howToPlay.generationArrows}</li>
    </ul>
  );
}

function DigipathColorHints() {
  const t = useTranslations();

  return (
    <ul className="list-disc space-y-1.5 pl-4 text-white/75">
      <li>
        <span className="font-bold text-[#3d9c46]">{t.howToPlay.colors.green}</span>{" "}
        {t.howToPlay.digipathGreen}
      </li>
      <li>
        <span className="font-bold text-[#b83a3a]">{t.howToPlay.colors.red}</span>{" "}
        {t.howToPlay.digipathRed}
      </li>
      <li>
        <span className="font-bold text-[#e6b800]">{t.howToPlay.colors.yellow}</span>{" "}
        {t.howToPlay.digipathYellow}
      </li>
    </ul>
  );
}

function DigipathTreeSection() {
  const t = useTranslations();

  return (
    <HowToPlaySection title={t.howToPlay.theTree}>
      <p className="text-white/75">{t.howToPlay.treeIntro}</p>
      <ul className="list-disc space-y-1.5 pl-4 text-white/75">
        <li>{t.howToPlay.treeAbove}</li>
        <li>{t.howToPlay.treeBelow}</li>
      </ul>
    </HowToPlaySection>
  );
}

export function HowToPlayContent({ variant }: HowToPlayContentProps) {
  const t = useTranslations();

  if (variant === "classic") {
    return (
      <div className="space-y-5">
        <HowToPlaySection title={t.howToPlay.howToPlay}>
          <p>{t.howToPlay.classicIntro1}</p>
          <p>{t.howToPlay.classicIntro2}</p>
          <ClassicColorHints />
          <p className="text-white/75">{t.howToPlay.classicReset}</p>
        </HowToPlaySection>

        <HowToPlaySection title={t.howToPlay.clues}>
          <p className="text-white/75">{t.howToPlay.classicCluesIntro}</p>
          <ul className="list-disc space-y-1 pl-4 text-white/75">
            <li>
              <span className="font-bold text-white">{t.clues.signatureMove}</span>
            </li>
            <li>
              <span className="font-bold text-white">{t.clues.description}</span>
            </li>
            <li>
              <span className="font-bold text-white">{t.clues.firstLetter}</span>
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
        <HowToPlaySection title={t.howToPlay.howToPlay}>
          <p>{t.howToPlay.digipathIntro1}</p>
          <p className="text-white/75">{t.howToPlay.digipathIntro2}</p>
          <DigipathColorHints />
          <p className="text-white/75">{t.howToPlay.digipathReset}</p>
        </HowToPlaySection>

        <DigipathTreeSection />

        <HowToPlaySection title={t.howToPlay.clues}>
          <p className="text-white/75">{t.howToPlay.digipathCluesIntro}</p>
          <ul className="list-disc space-y-1 pl-4 text-white/75">
            <li>
              <span className="font-bold text-white">{t.clues.silhouette}</span>
            </li>
            <li>
              <span className="font-bold text-white">{t.clues.description}</span>
            </li>
            <li>
              <span className="font-bold text-white">{t.clues.firstLetter}</span>
            </li>
          </ul>
        </HowToPlaySection>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p>{t.howToPlay.homeIntro1}</p>
      <p className="text-white/75">{t.howToPlay.homeIntro2}</p>
    </div>
  );
}
