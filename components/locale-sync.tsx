"use client";

import { useEffect } from "react";
import { useGameSettings } from "@/components/game-settings-provider";

export function LocaleSync() {
  const { settings } = useGameSettings();

  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  return null;
}
