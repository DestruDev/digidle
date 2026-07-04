import type { AppLocale } from "@/lib/i18n";

export type ChangelogRelease = {
  date: string;
  items: Record<AppLocale, string[]>;
};

/** Newest first. */
export const CHANGELOG: ChangelogRelease[] = [
  {
    date: "2026-07-04",
    items: {
      en: [
        "Added digiguessr.com at the bottom of the page.",
        "Classic mode now includes an Elements column with element icons; shared elements highlight yellow.",
      ],
      es: [
        "Añadido digiguessr.com en la parte inferior de la página.",
        "El modo Clásico incluye una columna de Elementos con iconos; los elementos compartidos se resaltan en amarillo.",
      ],
    },
  },
  {
    date: "2026-07-03",
    items: {
      en: [
        "Stats now show your attempts, average attempts, then players; attempts reflects your daily guess count only.",
        "Link previews and Google search thumbnail now use the DemiDevimon icon.",
      ],
      es: [
        "Las estadísticas muestran tus intentos, promedio de intentos y jugadores; intentos refleja solo tus adivinanzas de hoy.",
        "Las vistas previas de enlaces y la miniatura de Google ahora usan el icono de DemiDevimon.",
      ],
    },
  },
];

export function formatChangelogDate(date: string, locale: AppLocale): string {
  const parsed = new Date(`${date}T12:00:00`);
  return new Intl.DateTimeFormat(locale === "es" ? "es" : "en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(parsed);
}
