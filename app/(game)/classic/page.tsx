import Link from "next/link";

export default function ClassicPage() {
  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center py-8">
      <h2 className="text-3xl font-bold">Classic</h2>
      <p className="mt-4 max-w-md text-center text-foreground/80">
        Guess the Digimon name. You get feedback on each guess—use it to narrow
        down the answer.
      </p>
      <Link
        href="/"
        className="mt-8 rounded border border-foreground/25 px-4 py-2 text-sm hover:bg-foreground/10"
      >
        ← Back
      </Link>
    </div>
  );
}
