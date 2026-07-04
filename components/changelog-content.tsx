"use client";

import { useGameSettings } from "@/components/game-settings-provider";
import { CHANGELOG, formatChangelogDate } from "@/lib/changelog";

export function ChangelogContent() {
  const { settings } = useGameSettings();
  const locale = settings.language;

  return (
    <div className="space-y-6">
      {CHANGELOG.map((release) => (
        <section key={release.date}>
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#ffcb05] sm:text-sm">
            {formatChangelogDate(release.date, locale)}
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-white/85">
            {release.items[locale].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
