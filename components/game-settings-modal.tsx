"use client";

import { GameModal } from "@/components/game-modal";
import {
  useGameSettings,
  useTranslations,
} from "@/components/game-settings-provider";

type GameSettingsModalProps = {
  open: boolean;
  onClose: () => void;
};

export function GameSettingsModal({ open, onClose }: GameSettingsModalProps) {
  const { settings, setSetting } = useGameSettings();
  const t = useTranslations();

  return (
    <GameModal open={open} onClose={onClose} title={t.settingsModal.title}>
      <div className="space-y-4">
        <label className="flex items-center justify-between gap-4">
          <span>{t.settingsModal.colorBlindMode}</span>
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#6fb04a]"
            checked={settings.colorBlindMode}
            onChange={(e) => setSetting("colorBlindMode", e.target.checked)}
          />
        </label>
      </div>
    </GameModal>
  );
}
