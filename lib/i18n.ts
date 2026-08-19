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
    identicalElements: string;
    identicalParameters: string;
    errorPickName: string;
    errorPickFromList: string;
    errorAlreadyGuessed: string;
    target: string;
    targetDevTitle: string;
    newRandom: string;
    nextDigimon: string;
    confirmReset: string;
    bonusClues: string;
    tapToHide: string;
    tapToView: string;
    inOneTry: string;
    inNTries: (count: number) => string;
    evolutionPath: string;
    enlargeImage: string;
    points: string;
    pointsCost: (cost: number) => string;
    buyHint: string;
    cannotAffordHint: string;
    unlimitedGameOver: string;
    unlimitedGameOverFinalScore: string;
    unlimitedGameOverLongestStreak: string;
    unlimitedPlayAgain: string;
    streak: string;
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
    playTypeNew: string;
    streakDays: (count: number) => string;
  };
  stats: {
    players: string;
    playersDaily: string;
    playersUnlimited: string;
    attempts: string;
    averageGuesses: string;
    yesterdaysDigimon: string;
    timeUntilNext: string;
    dailyNote: string;
    highestStreak: string;
    highestScore: string;
    totalDigimonGuessed: string;
    unlimitedNote: string;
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
    unlimited: string;
    unlimitedIntro: string;
    unlimitedScoreTitle: string;
    unlimitedScore: string;
    unlimitedWrongLabel: string;
    unlimitedWrongCost: string;
    unlimitedCorrectLabel: string;
    unlimitedCorrectCost: string;
    unlimitedStreakTitle: string;
    unlimitedStreak: string;
    unlimitedHintsTitle: string;
    unlimitedHints: string;
    unlimitedHintSignature: string;
    unlimitedHintSilhouette: string;
    unlimitedHintDescription: string;
    unlimitedHintFirstLetter: string;
    unlimitedContinueTitle: string;
    unlimitedNextDigimon: string;
    unlimitedReset: string;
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
    identicalElements: "You found a Digimon with identical elements!",
    identicalParameters: "You guessed a Digimon with the exact parameters!",
    errorPickName: "Pick a Digimon name.",
    errorPickFromList: "Pick a Digimon from the list.",
    errorAlreadyGuessed: "Already guessed.",
    target: "Target",
    targetDevTitle: "Current guess target (dev)",
    newRandom: "RESET",
    nextDigimon: "Next Digimon",
    confirmReset: "CONFIRM",
    bonusClues: "Bonus clues",
    tapToHide: "Tap to hide",
    tapToView: "Tap to view",
    inOneTry: "In 1 try",
    inNTries: (count) => `In ${count} tries`,
    evolutionPath: "Evolution path for today's answer",
    enlargeImage: "View larger image",
    points: "Score",
    pointsCost: (cost) => `−${cost}`,
    buyHint: "Tap to buy",
    cannotAffordHint: "Not enough score",
    unlimitedGameOver: "GAME OVER",
    unlimitedGameOverFinalScore: "Best Score",
    unlimitedGameOverLongestStreak: "Longest Streak",
    unlimitedPlayAgain: "RESET",
    streak: "Streak",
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
    playTypeNew: "New",
    streakDays: (count) =>
      count === 1 ? "1 day streak" : `${count} day streak`,
  },
  stats: {
    players: "Players",
    playersDaily: "Players Today (Daily)",
    playersUnlimited: "Players Today (Unlimited)",
    attempts: "Attempts",
    averageGuesses: "Average attempts (Global)",
    yesterdaysDigimon: "Yesterday's Digimon",
    timeUntilNext: "Time until next puzzle",
    dailyNote: "Stats are for today's daily puzzle in this mode.",
    highestStreak: "Highest streak achieved",
    highestScore: "Highest score achieved",
    totalDigimonGuessed: "Total Digimon guessed",
    unlimitedNote: "Players count resets daily. Other stats are for Unlimited in this mode.",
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
    classicIntro1: "Guess Digimon names until you find today's answer.",
    classicIntro2:
      "Each guess shows feedback on Generation, Attribute, Elements, Type, Personality, and Traits.",
    classicReset: "Fewer guesses is better. New puzzle at midnight MDT.",
    classicCluesIntro: "Unlock as you guess — tap to view.",
    classicElementsIntro: "Every option that can appear in Classic:",
    generation: "Generation",
    attribute: "Attribute",
    type: "Type",
    basePersonality: "Base Personality",
    traits: "Traits",
    greenExact: "exact match",
    orangePartial: "partial match",
    redMiss: "no match",
    elementsYellowPartial: "Elements: some shared, not all",
    generationArrows: "Generation arrows: ↑ answer is higher, ↓ answer is lower",
    digipathIntro1: "Find the hidden Digimon in today's evolution tree.",
    digipathIntro2: "Each guess shows a colored result card.",
    digipathReset: "Fewer guesses is better. New tree at midnight MDT.",
    digipathGreen: "correct",
    digipathRed: "incorrect",
    digipathYellow: "same evolves-from / evolves-to lists as the answer",
    treeIntro: "Center ? is the mystery Digimon.",
    treeAbove: "Above: what it evolves to",
    treeBelow: "Below: what it evolves from",
    digipathCluesIntro: "Unlock on the mystery node — tap to toggle.",
    unlimited: "Unlimited",
    unlimitedIntro: "Practice mode with its own score and streak — separate from Daily.",
    unlimitedScoreTitle: "Score",
    unlimitedScore: "Start at 100 (display won't go below 0).",
    unlimitedWrongLabel: "Wrong guess",
    unlimitedWrongCost: "−3",
    unlimitedCorrectLabel: "Correct guess",
    unlimitedCorrectCost: "+60",
    unlimitedStreakTitle: "Streak",
    unlimitedStreak:
      "Digimon solved in a row. Clears and the run ends (game over) only if a wrong guess would drop your score below 0 — not from hitting exactly 0 or buying hints.",
    unlimitedHintsTitle: "Hints",
    unlimitedHints: "Buy anytime if you can afford them:",
    unlimitedHintSignature: "−15",
    unlimitedHintSilhouette: "−15",
    unlimitedHintDescription: "−30",
    unlimitedHintFirstLetter: "−60",
    unlimitedContinueTitle: "Continuing",
    unlimitedNextDigimon:
      "Correct → tap Next Digimon to continue (keeps score/streak).",
    unlimitedReset:
      "RESET asks for confirm, then restarts at 100. After game over, RESET starts a new run.",
    homeIntro1: "Pick Classic or Digivolution Path — each has a daily Digimon.",
    homeIntro2: "Open How to Play on a mode page for that mode's rules.",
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
    identicalElements: "¡Encontraste un Digimon con elementos idénticos!",
    identicalParameters: "¡Adivinaste un Digimon con los mismos parámetros exactos!",
    errorPickName: "Elige un nombre de Digimon.",
    errorPickFromList: "Elige un Digimon de la lista.",
    errorAlreadyGuessed: "Ya lo adivinaste.",
    target: "Objetivo",
    targetDevTitle: "Objetivo actual de adivinanza (dev)",
    newRandom: "REINICIAR",
    nextDigimon: "Siguiente Digimon",
    confirmReset: "CONFIRMAR",
    bonusClues: "Pistas extra",
    tapToHide: "Toca para ocultar",
    tapToView: "Toca para ver",
    inOneTry: "En 1 intento",
    inNTries: (count) => `En ${count} intentos`,
    evolutionPath: "Ruta de evolución de la respuesta de hoy",
    enlargeImage: "Ver imagen ampliada",
    points: "Puntuación",
    pointsCost: (cost) => `−${cost}`,
    buyHint: "Toca para comprar",
    cannotAffordHint: "Puntuación insuficiente",
    unlimitedGameOver: "FIN DE PARTIDA",
    unlimitedGameOverFinalScore: "Mejor puntuación",
    unlimitedGameOverLongestStreak: "Racha más larga",
    unlimitedPlayAgain: "REINICIAR",
    streak: "Racha",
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
    playTypeNew: "Nuevo",
    streakDays: (count) =>
      count === 1 ? "Racha de 1 día" : `Racha de ${count} días`,
  },
  stats: {
    players: "Jugadores",
    playersDaily: "Jugadores hoy (Diario)",
    playersUnlimited: "Jugadores hoy (Ilimitado)",
    attempts: "Intentos",
    averageGuesses: "Promedio de intentos (Global)",
    yesterdaysDigimon: "Digimon de ayer",
    timeUntilNext: "Tiempo hasta el próximo puzzle",
    dailyNote: "Las estadísticas corresponden al puzzle diario de hoy en este modo.",
    highestStreak: "Mejor racha alcanzada",
    highestScore: "Mejor puntuación alcanzada",
    totalDigimonGuessed: "Total de Digimon adivinados",
    unlimitedNote: "El contador de jugadores se reinicia a diario. Las demás estadísticas son del modo Ilimitado en este modo de juego.",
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
    classicIntro1: "Adivina nombres de Digimon hasta dar con el de hoy.",
    classicIntro2:
      "Cada intento muestra pistas de Generación, Atributo, Elementos, Tipo, Personalidad y Rasgos.",
    classicReset: "Menos intentos es mejor. Nuevo puzzle a medianoche MDT.",
    classicCluesIntro: "Se desbloquean al adivinar — tócalas para verlas.",
    classicElementsIntro: "Todas las opciones posibles en Clásico:",
    generation: "Generación",
    attribute: "Atributo",
    type: "Tipo",
    basePersonality: "Personalidad base",
    traits: "Rasgos",
    greenExact: "coincidencia exacta",
    orangePartial: "coincidencia parcial",
    redMiss: "sin coincidencia",
    elementsYellowPartial: "Elementos: algunos compartidos, no todos",
    generationArrows: "Flechas de Generación: ↑ la respuesta es mayor, ↓ es menor",
    digipathIntro1: "Encuentra el Digimon oculto en el árbol de evolución de hoy.",
    digipathIntro2: "Cada intento muestra una tarjeta de resultado coloreada.",
    digipathReset: "Menos intentos es mejor. Nuevo árbol a medianoche MDT.",
    digipathGreen: "correcto",
    digipathRed: "incorrecto",
    digipathYellow: "mismas listas de evoluciona desde / evoluciona hacia",
    treeIntro: "El ? del centro es el Digimon misterioso.",
    treeAbove: "Arriba: hacia qué evoluciona",
    treeBelow: "Abajo: de qué evoluciona",
    digipathCluesIntro: "Se desbloquean en el nodo misterioso — tócalas para activarlas.",
    unlimited: "Ilimitado",
    unlimitedIntro: "Modo práctica con puntuación y racha propias — aparte del Diario.",
    unlimitedScoreTitle: "Puntuación",
    unlimitedScore: "Empiezas con 100 (la puntuación mostrada no baja de 0).",
    unlimitedWrongLabel: "Intento fallido",
    unlimitedWrongCost: "−3",
    unlimitedCorrectLabel: "Acierto",
    unlimitedCorrectCost: "+60",
    unlimitedStreakTitle: "Racha",
    unlimitedStreak:
      "Digimon resueltos seguidos. Se borra y la partida termina (fin de partida) solo si un fallo bajaría tu puntuación de 0 — no por llegar exactamente a 0 ni por comprar pistas.",
    unlimitedHintsTitle: "Pistas",
    unlimitedHints: "Cómpralas cuando quieras si te alcanza:",
    unlimitedHintSignature: "−15",
    unlimitedHintSilhouette: "−15",
    unlimitedHintDescription: "−30",
    unlimitedHintFirstLetter: "−60",
    unlimitedContinueTitle: "Continuar",
    unlimitedNextDigimon:
      "Acierto → pulsa Siguiente Digimon para continuar (mantiene puntuación/racha).",
    unlimitedReset:
      "REINICIAR pide confirmación y reinicia a 100. Tras el fin de partida, REINICIAR empieza una nueva.",
    homeIntro1: "Elige Clásico o Ruta de Digivolución — cada uno tiene un Digimon diario.",
    homeIntro2: "Abre Cómo jugar en un modo para ver sus reglas.",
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
