import type { AppLocale } from "@/lib/i18n";

export type ChangelogRelease = {
  date: string;
  items: Record<AppLocale, string[]>;
};

/** Newest first. */
export const CHANGELOG: ChangelogRelease[] = [
  {
    date: "2026-09-17",
    items: {
      en: [
        "Guess search now finds names that contain the typed letters, not only names that start with them (e.g. grey shows BlackWarGreymon).",
      ],
      es: [
        "La búsqueda de adivinanzas ahora encuentra nombres que contienen las letras escritas, no solo los que empiezan por ellas (p. ej. grey muestra BlackWarGreymon).",
      ],
    },
  },
  {
    date: "2026-08-18",
    items: {
      en: [
        "Stats: player counts now read Players Today (Daily) or Players Today (Unlimited).",
      ],
      es: [
        "Estadísticas: el recuento de jugadores ahora dice Jugadores hoy (Diario) o Jugadores hoy (Ilimitado).",
      ],
    },
  },
  {
    date: "2026-08-03",
    items: {
      en: [
        "Added Unlimited mode: score/streak practice runs with purchasable hints, Next Digimon, and RESET.",
        "How to Play rewritten as short bullet points.",
        "Classic: Digimon portrait cells no longer turn green or red; other columns still show feedback colors.",
        "Classic Digimon portraits use the same soft gold glow as Digi-Path sprites.",
        "Classic: long Base Personality names (over 9 characters) use a slightly smaller text size so they fit.",
      ],
      es: [
        "Añadido el modo Ilimitado: partidas de práctica con puntuación/racha, pistas comprables, Siguiente Digimon y REINICIAR.",
        "Cómo jugar reescrito en viñetas cortas.",
        "Clásico: las casillas del retrato Digimon ya no se ponen verdes ni rojas; las demás columnas siguen mostrando colores de pistas.",
        "Los retratos Digimon del Clásico usan el mismo brillo dorado suave que los sprites de Digi-Path.",
        "Clásico: los nombres largos de Personalidad base (más de 9 caracteres) usan un tamaño de texto un poco menor para caber.",
      ],
    },
  },
  {
    date: "2026-07-09",
    items: {
      en: [
        "Digipath: when the silhouette hint is active on the mystery box, a search button opens a larger bordered preview; click outside the image or press Escape to close.",
      ],
      es: [
        "Digipath: con la pista de silueta activa en la casilla misteriosa, un botón de búsqueda abre una vista ampliada con borde; haz clic fuera de la imagen o pulsa Escape para cerrar.",
      ],
    },
  },
  {
    date: "2026-07-06",
    items: {
      en: [
        "Classic guess results: hover a Digimon portrait or Elements icons to see the name or element list in a banner overlay.",
      ],
      es: [
        "Resultados del Clásico: pasa el cursor sobre un retrato de Digimon o los iconos de Elementos para ver el nombre o la lista de elementos en una banda superpuesta.",
      ],
    },
  },
  {
    date: "2026-07-04",
    items: {
      en: [
        "Added digiguessr.com at the bottom of the page.",
        "Classic mode now includes an Elements column with element icons; shared elements highlight yellow.",
        "Digipath How to Play now clarifies that Digimon above ? are post-evolutions and below are pre-evolutions.",
        "Yesterday's Digimon in stats now shows its daily puzzle number (e.g. #1 Kiwimon), counting from the first puzzle.",
        "Classic How to Play now explains the Elements column, including yellow partial matches and all combat elements.",
      ],
      es: [
        "Añadido digiguessr.com en la parte inferior de la página.",
        "El modo Clásico incluye una columna de Elementos con iconos; los elementos compartidos se resaltan en amarillo.",
        "Cómo jugar de Digipath aclara que arriba del ? están las post-evoluciones y abajo las pre-evoluciones.",
        "El Digimon de ayer en estadísticas muestra su número de puzzle diario (p. ej. #1 Kiwimon), contando desde el primero.",
        "Cómo jugar del Clásico ahora explica la columna Elementos, incluidas coincidencias parciales en amarillo y todos los elementos de combate.",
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
