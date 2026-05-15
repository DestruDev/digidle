import { DigidleTitleBar } from "@/components/digidle-title-bar";

export default function GameLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background font-[family-name:var(--font-pixel)] text-foreground">
      <main className="relative z-0 mx-auto flex min-h-screen w-full max-w-md flex-col items-center px-4 pb-12 pt-12 sm:pt-16">
        <DigidleTitleBar />
        {children}
      </main>
    </div>
  );
}
