export function GameInfoContent() {
  return (
    <div className="space-y-4">
      <p>
        <span className="font-bold text-white">Digidle</span> is a daily Digimon
        guessing game. Find the right Digimon in as few guesses as you can.
      </p>
      <p>
        A new puzzle appears each day at midnight Mountain Time (MDT). Your
        progress resets when the day changes.
      </p>
      <p>
        <span className="font-bold text-white">Classic</span> — Type a Digimon
        name and submit guesses. Each try shows whether Generation, Attribute,
        Type, and Base Personality match the answer.
      </p>
      <p>
        <span className="font-bold text-white">Silhouette</span> — Identify the
        Digimon from its shadow.
      </p>
      <p>
        <span className="font-bold text-white">Digievopath</span> — Follow the
        evolution line and guess which Digimon fits the path.
      </p>
      <p className="text-white/70">
        Digimon and related names, characters, and imagery are trademarks and/or
        copyrights of Bandai, Bandai Namco, Toei Animation, and their respective
        owners. Digidle is an unofficial fan project and is not affiliated with or
        endorsed by them.
      </p>
    </div>
  );
}
