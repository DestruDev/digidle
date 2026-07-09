export type AppLocale = "en" | "es";

export const defaultAppLocale: AppLocale = "en";

export const APP_LOCALES: AppLocale[] = ["en", "es"];

export type Messages = {
  languageName: string;
  common: {
    close: string;
    noMatches: string;
    language: string;
    mdt: string;
  };
  nav: {
    settings: string;
    changeLanguage: string;
    about: string;
    aboutGame: string;
    supportKofi: string;
    changelog: string;
    backToHome: string;
    gameModes: string;
    gameMode: string;
  };
  home: {
    tagline: string;
    classicTitle: string;
    classicSubtitle: string;
    digipathTitle: string;
    digipathSubtitle: string;
  };
  tabs: {
    classic: string;
    digipath: string;
  };
  languageModal: {
    title: string;
    description: string;
  };
  changelogModal: {
    title: string;
  };
  settingsModal: {
    title: string;
    colorBlindMode: string;
  };
  aboutModal: {
    title: string;
    intro: string;
    disclaimer: string;
    backgroundCredit: string;
    dataCredit: string;
    madeBy: string;
  };
  game: {
    guessPlaceholder: string;
    guessLabel: string;
    guessPathLabel: string;
    submitGuess: string;
    winMessage: string;
    winMessageUnlimited: string;
    identicalElements: string;
    identicalParameters: string;
    errorPickName: string;
    errorPickFromList: string;
    errorAlreadyGuessed: string;
    target: string;
    targetDevTitle: string;
    newRandom: string;
    bonusClues: string;
    tapToHide: string;
    tapToView: string;
    inOneTry: string;
    inNTries: (count: number) => string;
    evolutionPath: string;
    enlargeImage: string;
  };
  clues: {
    signatureMove: string;
    description: string;
    firstLetter: string;
    silhouette: string;
    noDescription: string;
    noSignatureMove: string;
  };
  columns: {
    digimon: string;
    generation: string;
    attribute: string;
    elements: string;
    type: string;
    basePersonality: string;
    traits: string;
  };
  panel: {
    howToPlay: string;
    howToPlayTitle: string;
    stats: string;
    statsTitle: string;
    playTypeDaily: string;
    playTypeUnlimited: string;
    playTypeComingSoon: string;
    playTypeUnlimitedComingSoon: string;
    playTypeSwitchTo: (label: string) => string;
    streakDays: (count: number) => string;
  };
  stats: {
    players: string;
    attempts: string;
    averageGuesses: string;
    yesterdaysDigimon: string;
    timeUntilNext: string;
    dailyNote: string;
  };
  dev: {
    setTarget: string;
    setTargetTitle: string;
    classicHint: string;
    digipathHint: string;
    apply: string;
    digimonNameLabel: string;
    typeDigimonPlaceholder: string;
    setButton: string;
  };
  howToPlay: {
    howToPlay: string;
    elements: string;
    clues: string;
    theTree: string;
    colors: {
      green: string;
      orange: string;
      red: string;
      yellow: string;
    };
    classicIntro1: string;
    classicIntro2: string;
    classicReset: string;
    classicCluesIntro: string;
    classicElementsIntro: string;
    generation: string;
    attribute: string;
    type: string;
    basePersonality: string;
    traits: string;
    greenExact: string;
    orangePartial: string;
    redMiss: string;
    elementsYellowPartial: string;
    generationArrows: string;
    digipathIntro1: string;
    digipathIntro2: string;
    digipathReset: string;
    digipathGreen: string;
    digipathRed: string;
    digipathYellow: string;
    treeIntro: string;
    treeAbove: string;
    treeBelow: string;
    digipathCluesIntro: string;
    homeIntro1: string;
    homeIntro2: string;
  };
};

const en: Messages = {
  languageName: "English",
  common: {
    close: "Close",
    noMatches: "No matches",
    language: "Language",
    mdt: "(MDT)",
  },
  nav: {
    settings: "Settings",
    changeLanguage: "Change Language",
    about: "About",
    aboutGame: "About the game",
    supportKofi: "Support on Ko-fi",
    changelog: "Changelog",
    backToHome: "Digiguessr — back to home",
    gameModes: "Game modes",
    gameMode: "Game mode",
  },
  home: {
    tagline: "Guess the Digimon!",
    classicTitle: "Classic",
    classicSubtitle: "Narrow it down with trait hints",
    digipathTitle: "Digivolution Path",
    digipathSubtitle: "Find the hidden Digimon in the tree",
  },
  tabs: {
    classic: "Classic",
    digipath: "Digi-Path",
  },
  languageModal: {
    title: "Please select a language",
    description:
      "Your chosen language updates menus, buttons, and other on-screen text.",
  },
  changelogModal: {
    title: "Changelog",
  },
  settingsModal: {
    title: "Settings",
    colorBlindMode: "Color blind mode",
  },
  aboutModal: {
    title: "About Digiguessr",
    intro:
      "A new Digimon puzzle arrives each day—track down the answer in as few guesses as you can.",
    disclaimer:
      "is a fan-made guessing game with no official ties to Bandai, Bandai Namco, or Toei Animation. Digimon names, characters, and artwork are trademarks and/or copyrights of their respective owners. None of those companies endorse or sponsor this site.",
    backgroundCredit: "Site background:",
    dataCredit: "Game data sourced from the",
    madeBy: "Made by",
  },
  game: {
    guessPlaceholder: "Guess a Digimon...",
    guessLabel: "Guess a Digimon",
    guessPathLabel: "Guess a Digimon on the path",
    submitGuess: "Submit guess",
    winMessage: "Correct! Come back tomorrow for a new Digimon!",
    winMessageUnlimited: "Correct! Press New Digimon to play again.",
    identicalElements: "You found a Digimon with identical elements!",
    identicalParameters: "You guessed a Digimon with the exact parameters!",
    errorPickName: "Pick a Digimon name.",
    errorPickFromList: "Pick a Digimon from the list.",
    errorAlreadyGuessed: "Already guessed.",
    target: "Target",
    targetDevTitle: "Current guess target (dev)",
    newRandom: "New Digimon",
    bonusClues: "Bonus clues",
    tapToHide: "Tap to hide",
    tapToView: "Tap to view",
    inOneTry: "In 1 try",
    inNTries: (count) => `In ${count} tries`,
    evolutionPath: "Evolution path for today's answer",
    enlargeImage: "View larger image",
  },
  clues: {
    signatureMove: "Signature Move Hint",
    description: "Description Hint",
    firstLetter: "First Letter Hint",
    silhouette: "Silhouette Hint",
    noDescription: "No description available.",
    noSignatureMove: "No signature move listed.",
  },
  columns: {
    digimon: "Digimon",
    generation: "Generation",
    attribute: "Attribute",
    elements: "Elements",
    type: "Type",
    basePersonality: "Base Personality",
    traits: "Traits",
  },
  panel: {
    howToPlay: "How to Play",
    howToPlayTitle: "How to play",
    stats: "Stats",
    statsTitle: "Stats",
    playTypeDaily: "Daily",
    playTypeUnlimited: "Unlimited",
    playTypeComingSoon: "Coming soon",
    playTypeUnlimitedComingSoon: "Unlimited — Coming Soon",
    playTypeSwitchTo: (label) => `Switch to ${label}`,
    streakDays: (count) =>
      count === 1 ? "1 day streak" : `${count} day streak`,
  },
  stats: {
    players: "Players",
    attempts: "Attempts",
    averageGuesses: "Average attempts",
    yesterdaysDigimon: "Yesterday's Digimon",
    timeUntilNext: "Time until next puzzle",
    dailyNote: "Stats are for today's daily puzzle in this mode.",
  },
  dev: {
    setTarget: "Set target Digimon",
    setTargetTitle: "Set guess target",
    classicHint:
      "Choose which Digimon is the answer for this Classic puzzle. Guesses reset.",
    digipathHint:
      "Choose which Digimon is the center of this digivolution tree. Guesses reset.",
    apply: "Apply",
    digimonNameLabel: "Digimon name",
    typeDigimonPlaceholder: "Type a Digimon name...",
    setButton: "Set",
  },
  howToPlay: {
    howToPlay: "How to play",
    elements: "Elements",
    clues: "Clues",
    theTree: "The tree",
    colors: {
      green: "Green",
      orange: "Orange",
      red: "Red",
      yellow: "Yellow",
    },
    classicIntro1:
      "One Digimon is chosen each day in Classic mode. Enter a name and submit guesses until you land on the answer.",
    classicIntro2:
      "Every guess fills in a row of feedback across Digimon, Generation, Attribute, Elements, Type, Base Personality, and Traits. Use those hints to narrow the field.",
    classicReset:
      "Solve the puzzle in as few guesses as possible. A new challenge unlocks at midnight Mountain Time (MDT).",
    classicCluesIntro:
      "Extra hints unlock as you keep guessing. Tap a clue to show it.",
    classicElementsIntro:
      "Each guess is compared across these Digimon fields. Values below are every option that can appear in Classic mode.",
    generation: "Generation",
    attribute: "Attribute",
    type: "Type",
    basePersonality: "Base Personality",
    traits: "Traits",
    greenExact: "means that element matches the answer exactly.",
    orangePartial:
      "means a partial match—for example, one shared trait when the full trait list does not match.",
    redMiss: "means your guess and the answer share nothing for that element.",
    elementsYellowPartial:
      "on Elements means your guess shares at least one combat element with the answer, but not the full set.",
    generationArrows:
      "On Generation, arrows can appear when the stage is wrong, pointing up if the answer evolves further along the line or down if it sits earlier.",
    digipathIntro1:
      "Each day, one Digimon is hidden in the Digivolution Path tree. Type a name and submit guesses until you find it.",
    digipathIntro2:
      "Every guess becomes a colored result card showing whether it was right, wrong, or shares the answer's evolution lists.",
    digipathReset:
      "Solve it in as few guesses as you can. A new tree arrives at midnight Mountain Time (MDT).",
    digipathGreen: "means you found the mystery Digimon.",
    digipathRed: "means that guess is incorrect.",
    digipathYellow:
      "means a different Digimon with the exact same evolves from and evolves to lists as the answer.",
    treeIntro:
      "The tree centers on a hidden mystery Digimon marked with ?.",
    treeAbove:
      "Above the ? are post-evolutions — what the mystery Digimon evolves to.",
    treeBelow:
      "Below the ? are pre-evolutions — what the mystery Digimon evolves from.",
    digipathCluesIntro:
      "Bonus clues unlock on the mystery node. Toggle them on when they become available.",
    homeIntro1:
      "A new Digimon puzzle is waiting in each mode every day. Pick Classic or Digivolution Path below the logo, then start guessing.",
    homeIntro2:
      "Open How to Play on a mode page for rules, clues, and feedback specific to that game.",
  },
};

const es: Messages = {
  languageName: "Español",
  common: {
    close: "Cerrar",
    noMatches: "Sin coincidencias",
    language: "Idioma",
    mdt: "(MDT)",
  },
  nav: {
    settings: "Ajustes",
    changeLanguage: "Cambiar idioma",
    about: "Acerca de",
    aboutGame: "Acerca del juego",
    supportKofi: "Apoyar en Ko-fi",
    changelog: "Registro de cambios",
    backToHome: "Digiguessr — volver al inicio",
    gameModes: "Modos de juego",
    gameMode: "Modo de juego",
  },
  home: {
    tagline: "¡Adivina el Digimon!",
    classicTitle: "Clásico",
    classicSubtitle: "Acótalo con pistas de rasgos",
    digipathTitle: "Ruta de Digivolución",
    digipathSubtitle: "Encuentra el Digimon oculto en el árbol",
  },
  tabs: {
    classic: "Clásico",
    digipath: "Digi-Ruta",
  },
  languageModal: {
    title: "Selecciona un idioma",
    description:
      "El idioma elegido actualiza menús, botones y demás textos en pantalla.",
  },
  changelogModal: {
    title: "Registro de cambios",
  },
  settingsModal: {
    title: "Ajustes",
    colorBlindMode: "Modo daltónico",
  },
  aboutModal: {
    title: "Acerca de Digiguessr",
    intro:
      "Cada día llega un nuevo puzzle de Digimon: encuentra la respuesta con la menor cantidad de intentos posible.",
    disclaimer:
      "es un juego de adivinanzas hecho por fans, sin vínculos oficiales con Bandai, Bandai Namco ni Toei Animation. Los nombres, personajes y arte de Digimon son marcas registradas y/o derechos de autor de sus respectivos dueños. Ninguna de esas empresas respalda ni patrocina este sitio.",
    backgroundCredit: "Fondo del sitio:",
    dataCredit: "Datos del juego obtenidos de",
    madeBy: "Hecho por",
  },
  game: {
    guessPlaceholder: "Adivina un Digimon...",
    guessLabel: "Adivina un Digimon",
    guessPathLabel: "Adivina un Digimon en la ruta",
    submitGuess: "Enviar intento",
    winMessage: "¡Correcto! ¡Vuelve mañana por un nuevo Digimon!",
    winMessageUnlimited: "¡Correcto! Pulsa Nuevo Digimon para jugar otra vez.",
    identicalElements: "¡Encontraste un Digimon con elementos idénticos!",
    identicalParameters: "¡Adivinaste un Digimon con los mismos parámetros exactos!",
    errorPickName: "Elige un nombre de Digimon.",
    errorPickFromList: "Elige un Digimon de la lista.",
    errorAlreadyGuessed: "Ya lo adivinaste.",
    target: "Objetivo",
    targetDevTitle: "Objetivo actual de adivinanza (dev)",
    newRandom: "Nuevo Digimon",
    bonusClues: "Pistas extra",
    tapToHide: "Toca para ocultar",
    tapToView: "Toca para ver",
    inOneTry: "En 1 intento",
    inNTries: (count) => `En ${count} intentos`,
    evolutionPath: "Ruta de evolución de la respuesta de hoy",
    enlargeImage: "Ver imagen ampliada",
  },
  clues: {
    signatureMove: "Pista de movimiento especial",
    description: "Pista de descripción",
    firstLetter: "Pista de primera letra",
    silhouette: "Pista de silueta",
    noDescription: "No hay descripción disponible.",
    noSignatureMove: "No hay movimiento especial registrado.",
  },
  columns: {
    digimon: "Digimon",
    generation: "Generación",
    attribute: "Atributo",
    elements: "Elementos",
    type: "Tipo",
    basePersonality: "Personalidad base",
    traits: "Rasgos",
  },
  panel: {
    howToPlay: "Cómo jugar",
    howToPlayTitle: "Cómo jugar",
    stats: "Estadísticas",
    statsTitle: "Estadísticas",
    playTypeDaily: "Diario",
    playTypeUnlimited: "Ilimitado",
    playTypeComingSoon: "Próximamente",
    playTypeUnlimitedComingSoon: "Ilimitado — Próximamente",
    playTypeSwitchTo: (label) => `Cambiar a ${label}`,
    streakDays: (count) =>
      count === 1 ? "Racha de 1 día" : `Racha de ${count} días`,
  },
  stats: {
    players: "Jugadores",
    attempts: "Intentos",
    averageGuesses: "Promedio de intentos",
    yesterdaysDigimon: "Digimon de ayer",
    timeUntilNext: "Tiempo hasta el próximo puzzle",
    dailyNote: "Las estadísticas corresponden al puzzle diario de hoy en este modo.",
  },
  dev: {
    setTarget: "Fijar Digimon objetivo",
    setTargetTitle: "Fijar objetivo de adivinanza",
    classicHint:
      "Elige qué Digimon es la respuesta de este puzzle Clásico. Los intentos se reinician.",
    digipathHint:
      "Elige qué Digimon está en el centro de este árbol de digivolución. Los intentos se reinician.",
    apply: "Aplicar",
    digimonNameLabel: "Nombre del Digimon",
    typeDigimonPlaceholder: "Escribe un nombre de Digimon...",
    setButton: "Fijar",
  },
  howToPlay: {
    howToPlay: "Cómo jugar",
    elements: "Elementos",
    clues: "Pistas",
    theTree: "El árbol",
    colors: {
      green: "Verde",
      orange: "Naranja",
      red: "Rojo",
      yellow: "Amarillo",
    },
    classicIntro1:
      "Cada día se elige un Digimon en el modo Clásico. Escribe un nombre y envía intentos hasta acertar la respuesta.",
    classicIntro2:
      "Cada intento llena una fila de retroalimentación sobre Digimon, Generación, Atributo, Elementos, Tipo, Personalidad base y Rasgos. Usa esas pistas para acotar el campo.",
    classicReset:
      "Resuelve el puzzle con la menor cantidad de intentos posible. Un nuevo reto se desbloquea a medianoche, hora de las Montañas (MDT).",
    classicCluesIntro:
      "Las pistas extra se desbloquean a medida que sigues adivinando. Toca una pista para mostrarla.",
    classicElementsIntro:
      "Cada intento se compara en estos campos de Digimon. Los valores abajo son todas las opciones que pueden aparecer en el modo Clásico.",
    generation: "Generación",
    attribute: "Atributo",
    type: "Tipo",
    basePersonality: "Personalidad base",
    traits: "Rasgos",
    greenExact: "significa que ese elemento coincide exactamente con la respuesta.",
    orangePartial:
      "significa coincidencia parcial; por ejemplo, un rasgo compartido cuando la lista completa no coincide.",
    redMiss: "significa que tu intento y la respuesta no comparten nada en ese elemento.",
    elementsYellowPartial:
      "en Elementos significa que tu intento comparte al menos un elemento de combate con la respuesta, pero no el conjunto completo.",
    generationArrows:
      "En Generación, pueden aparecer flechas cuando la etapa es incorrecta: hacia arriba si la respuesta evoluciona más adelante en la línea, o hacia abajo si está antes.",
    digipathIntro1:
      "Cada día, un Digimon está oculto en el árbol de Ruta de Digivolución. Escribe un nombre y envía intentos hasta encontrarlo.",
    digipathIntro2:
      "Cada intento se convierte en una tarjeta de resultado coloreada que indica si fue correcto, incorrecto o comparte las listas de evolución de la respuesta.",
    digipathReset:
      "Resuélvelo con la menor cantidad de intentos posible. Un nuevo árbol llega a medianoche, hora de las Montañas (MDT).",
    digipathGreen: "significa que encontraste al Digimon misterioso.",
    digipathRed: "significa que ese intento es incorrecto.",
    digipathYellow:
      "significa un Digimon distinto con exactamente las mismas listas de evoluciona desde y evoluciona hacia que la respuesta.",
    treeIntro:
      "El árbol se centra en un Digimon misterioso oculto marcado con ?.",
    treeAbove:
      "Arriba del ? están las post-evoluciones: hacia qué evoluciona el Digimon misterioso.",
    treeBelow:
      "Abajo del ? están las pre-evoluciones: de qué evoluciona el Digimon misterioso.",
    digipathCluesIntro:
      "Las pistas extra se desbloquean en el nodo misterioso. Actívalas cuando estén disponibles.",
    homeIntro1:
      "Cada día hay un nuevo puzzle de Digimon en cada modo. Elige Clásico o Ruta de Digivolución debajo del logo y empieza a adivinar.",
    homeIntro2:
      "Abre Cómo jugar en la página de un modo para ver reglas, pistas y retroalimentación específicas de ese juego.",
  },
};

export const MESSAGES: Record<AppLocale, Messages> = { en, es };

export const LANGUAGES = [
  { value: "en" as const, label: en.languageName, flag: "us" as const },
  { value: "es" as const, label: es.languageName, flag: "es" as const },
] as const;

export function getMessages(locale: AppLocale): Messages {
  return MESSAGES[locale] ?? MESSAGES.en;
}

export function isAppLocale(value: string): value is AppLocale {
  return APP_LOCALES.includes(value as AppLocale);
}

export function getClueLabel(
  locale: AppLocale,
  clueId: "signature-move" | "description" | "first-letter" | "silhouette",
): string {
  const t = getMessages(locale).clues;
  switch (clueId) {
    case "signature-move":
      return t.signatureMove;
    case "description":
      return t.description;
    case "first-letter":
      return t.firstLetter;
    case "silhouette":
      return t.silhouette;
  }
}

export function getModeLabel(locale: AppLocale, mode: "classic" | "digivolutionpath"): string {
  if (mode === "classic") {
    return getMessages(locale).home.classicTitle;
  }
  return getMessages(locale).home.digipathTitle;
}
