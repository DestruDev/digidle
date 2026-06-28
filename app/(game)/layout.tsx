import { LocaleSync } from "@/components/locale-sync";
import { DigidleTitleBar } from "@/components/digidle-title-bar";
import { GameModeTabs } from "@/components/game-mode-tabs";
import { PageFooterActions } from "@/components/page-footer-actions";
import { GameSettingsProvider } from "@/components/game-settings-provider";
import { SpriteRainProvider } from "@/components/sprite-rain-provider";

export default function GameLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <GameSettingsProvider>
      <SpriteRainProvider>
        <LocaleSync />
        <div className="relative min-h-screen overflow-x-hidden font-[family-name:var(--font-geist-sans)] text-foreground">
          <main className="relative z-0 mx-auto flex min-h-screen w-full max-w-xl flex-col items-center px-4 pb-12 pt-12 sm:pb-16 sm:pt-16">
            <DigidleTitleBar />
            <GameModeTabs />
            {children}
            <PageFooterActions />
          </main>
        </div>
      </SpriteRainProvider>
    </GameSettingsProvider>
  );
}
