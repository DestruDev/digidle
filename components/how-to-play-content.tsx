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

function BulletList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1 pl-4 text-white/75">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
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
    <BulletList
      items={[
        <>
          <span className="font-bold text-[#3d9c46]">{t.howToPlay.colors.green}</span>
          {" — "}
          {t.howToPlay.greenExact}
        </>,
        <>
          <span className="font-bold text-[#e07b39]">{t.howToPlay.colors.orange}</span>
          {" — "}
          {t.howToPlay.orangePartial}
        </>,
        <>
          <span className="font-bold text-[#b83a3a]">{t.howToPlay.colors.red}</span>
          {" — "}
          {t.howToPlay.redMiss}
        </>,
        <>
          <span className="font-bold text-[#e6b800]">{t.howToPlay.colors.yellow}</span>
          {" — "}
          {t.howToPlay.elementsYellowPartial}
        </>,
        t.howToPlay.generationArrows,
      ]}
    />
  );
}

function DigipathColorHints() {
  const t = useTranslations();

  return (
    <BulletList
      items={[
        <>
          <span className="font-bold text-[#3d9c46]">{t.howToPlay.colors.green}</span>
          {" — "}
          {t.howToPlay.digipathGreen}
        </>,
        <>
          <span className="font-bold text-[#b83a3a]">{t.howToPlay.colors.red}</span>
          {" — "}
          {t.howToPlay.digipathRed}
        </>,
        <>
          <span className="font-bold text-[#e6b800]">{t.howToPlay.colors.yellow}</span>
          {" — "}
          {t.howToPlay.digipathYellow}
        </>,
      ]}
    />
  );
}

function DigipathTreeSection() {
  const t = useTranslations();

  return (
    <HowToPlaySection title={t.howToPlay.theTree}>
      <BulletList
        items={[
          t.howToPlay.treeIntro,
          t.howToPlay.treeAbove,
          t.howToPlay.treeBelow,
        ]}
      />
    </HowToPlaySection>
  );
}

function UnlimitedHowToPlaySection({
  variant,
}: {
  variant: "classic" | "digivolutionpath";
}) {
  const t = useTranslations();

  const hintItems =
    variant === "classic"
      ? [
          <>
            <span className="font-bold text-white">{t.clues.signatureMove}</span>
            {` ${t.howToPlay.unlimitedHintSignature}`}
          </>,
          <>
            <span className="font-bold text-white">{t.clues.description}</span>
            {` ${t.howToPlay.unlimitedHintDescription}`}
          </>,
          <>
            <span className="font-bold text-white">{t.clues.firstLetter}</span>
            {` ${t.howToPlay.unlimitedHintFirstLetter}`}
          </>,
        ]
      : [
          <>
            <span className="font-bold text-white">{t.clues.silhouette}</span>
            {` ${t.howToPlay.unlimitedHintSilhouette}`}
          </>,
          <>
            <span className="font-bold text-white">{t.clues.description}</span>
            {` ${t.howToPlay.unlimitedHintDescription}`}
          </>,
          <>
            <span className="font-bold text-white">{t.clues.firstLetter}</span>
            {` ${t.howToPlay.unlimitedHintFirstLetter}`}
          </>,
        ];

  return (
    <HowToPlaySection title={t.howToPlay.unlimited}>
      <p className="text-white/75">{t.howToPlay.unlimitedIntro}</p>

      <div className="space-y-3.5">
        <div className="space-y-1.5">
          <p className="font-bold text-white">{t.howToPlay.unlimitedScoreTitle}</p>
          <BulletList
            items={[
              t.howToPlay.unlimitedScore,
              <>
                <span className="font-bold text-white">
                  {t.howToPlay.unlimitedWrongLabel}
                </span>
                {`: ${t.howToPlay.unlimitedWrongCost}`}
              </>,
              <>
                <span className="font-bold text-white">
                  {t.howToPlay.unlimitedCorrectLabel}
                </span>
                {`: ${t.howToPlay.unlimitedCorrectCost}`}
              </>,
            ]}
          />
        </div>

        <div className="space-y-1.5 border-t border-white/10 pt-3">
          <p className="font-bold text-white">{t.howToPlay.unlimitedStreakTitle}</p>
          <BulletList items={[t.howToPlay.unlimitedStreak]} />
        </div>

        <div className="space-y-1.5 border-t border-white/10 pt-3">
          <p className="font-bold text-white">{t.howToPlay.unlimitedHintsTitle}</p>
          <p className="text-white/75">{t.howToPlay.unlimitedHints}</p>
          <BulletList items={hintItems} />
        </div>

        <div className="space-y-1.5 border-t border-white/10 pt-3">
          <p className="font-bold text-white">{t.howToPlay.unlimitedContinueTitle}</p>
          <BulletList
            items={[
              t.howToPlay.unlimitedNextDigimon,
              t.howToPlay.unlimitedReset,
            ]}
          />
        </div>
      </div>
    </HowToPlaySection>
  );
}

export function HowToPlayContent({ variant }: HowToPlayContentProps) {
  const t = useTranslations();

  if (variant === "classic") {
    return (
      <div className="space-y-5">
        <HowToPlaySection title={t.howToPlay.howToPlay}>
          <BulletList
            items={[
              t.howToPlay.classicIntro1,
              t.howToPlay.classicIntro2,
              t.howToPlay.classicReset,
            ]}
          />
          <ClassicColorHints />
        </HowToPlaySection>

        <HowToPlaySection title={t.howToPlay.clues}>
          <BulletList
            items={[
              t.howToPlay.classicCluesIntro,
              <span className="font-bold text-white">{t.clues.signatureMove}</span>,
              <span className="font-bold text-white">{t.clues.description}</span>,
              <span className="font-bold text-white">{t.clues.firstLetter}</span>,
            ]}
          />
        </HowToPlaySection>

        <UnlimitedHowToPlaySection variant="classic" />

        <ClassicElementsSection />
      </div>
    );
  }

  if (variant === "digivolutionpath") {
    return (
      <div className="space-y-5">
        <HowToPlaySection title={t.howToPlay.howToPlay}>
          <BulletList
            items={[
              t.howToPlay.digipathIntro1,
              t.howToPlay.digipathIntro2,
              t.howToPlay.digipathReset,
            ]}
          />
          <DigipathColorHints />
        </HowToPlaySection>

        <DigipathTreeSection />

        <HowToPlaySection title={t.howToPlay.clues}>
          <BulletList
            items={[
              t.howToPlay.digipathCluesIntro,
              <span className="font-bold text-white">{t.clues.silhouette}</span>,
              <span className="font-bold text-white">{t.clues.description}</span>,
              <span className="font-bold text-white">{t.clues.firstLetter}</span>,
            ]}
          />
        </HowToPlaySection>

        <UnlimitedHowToPlaySection variant="digivolutionpath" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BulletList items={[t.howToPlay.homeIntro1, t.howToPlay.homeIntro2]} />
    </div>
  );
}
