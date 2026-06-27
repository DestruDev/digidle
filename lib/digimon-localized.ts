import type { AppLocale } from "@/lib/i18n";
import type { Digimon } from "@/lib/digimon";
import { getMessages } from "@/lib/i18n";

export function getDigimonDescription(
  digimon: Digimon,
  locale: AppLocale,
): string {
  if (locale === "es") {
    return digimon.descriptionEs?.trim() ?? "";
  }
  return digimon.description?.trim() ?? "";
}

export function getDigimonRedactedDescription(
  digimon: Digimon,
  locale: AppLocale,
): string {
  const redacted =
    locale === "es"
      ? digimon.nameRedactedDescriptionEs?.trim()
      : digimon.nameRedactedDescription?.trim();

  return redacted || getMessages(locale).clues.noDescription;
}
