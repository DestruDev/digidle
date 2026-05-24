import { DailyStatsBar } from "@/components/daily-stats-bar";
import { DigidleTitleBar } from "@/components/digidle-title-bar";
import { GameModeTabs } from "@/components/game-mode-tabs";
import { GameSettingsProvider } from "@/components/game-settings-provider";
import { GuessTargetDisplay } from "@/components/guess-target-display";

export default function GameLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <GameSettingsProvider>
      <div className="relative min-h-screen overflow-hidden bg-background font-[family-name:var(--font-geist-sans)] text-foreground">
        <GuessTargetDisplay />
        <DailyStatsBar />
        <main className="relative z-0 mx-auto flex min-h-screen w-full max-w-xl flex-col items-center px-4 pb-12 pt-12 sm:pt-16">
          <DigidleTitleBar />
          <GameModeTabs />
          {children}
        </main>
      </div>
    </GameSettingsProvider>
  );
}
