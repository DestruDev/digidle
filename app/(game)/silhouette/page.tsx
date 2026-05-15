import Link from "next/link";

export default function SilhouettePage() {
  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center py-8">
      <h2 className="text-3xl font-bold">Silhouette</h2>
      <p className="mt-4 max-w-md text-center text-foreground/80">
        Identify the Digimon from its silhouette. Same daily puzzle spirit with a
        different twist.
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
