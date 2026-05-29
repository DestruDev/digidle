import { DigidleTitleBar } from "@/components/digidle-title-bar";
import { GameModeTabs } from "@/components/game-mode-tabs";
import { GameSettingsProvider } from "@/components/game-settings-provider";

export default function GameLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <GameSettingsProvider>
      <div className="relative min-h-screen overflow-x-hidden bg-background font-[family-name:var(--font-geist-sans)] text-foreground">
        <main className="relative z-0 mx-auto flex min-h-screen w-full max-w-xl flex-col items-center px-4 pb-48 pt-12 sm:pb-56 sm:pt-16">
          <DigidleTitleBar />
          <GameModeTabs />
          {children}
        </main>
      </div>
    </GameSettingsProvider>
  );
}
