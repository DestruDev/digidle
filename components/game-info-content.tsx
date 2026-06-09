export function GameInfoContent() {
  return (
    <div className="space-y-4">
      <p>
        A new Digimon puzzle arrives each day—track down the answer in as few
        guesses as you can.
      </p>
      <p className="text-white/70">
        <span className="font-bold text-white">Digiguessr</span> is a fan-made
        guessing game with no official ties to Bandai, Bandai Namco, or Toei
        Animation. Digimon names, characters, and artwork are trademarks and/or
        copyrights of their respective owners. None of those companies endorse
        or sponsor this site.
      </p>
      <p className="text-white/70">
        Site background:{" "}
        <a
          href="https://wall.alphacoders.com/big.php?i=487460"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#ffcb05] underline underline-offset-2 hover:text-white"
        >
          Digimon Epic Clash 4K Ultra HD Wallpaper
        </a>{" "}
        by jhim.
      </p>
      <p className="text-white/70">
        Game data sourced from the{" "}
        <a
          href="https://www.grindosaur.com/en/games/digimon-story-time-stranger"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#ffcb05] underline underline-offset-2 hover:text-white"
        >
          Grindosaur — Digimon Story Time Stranger Wiki
        </a>
        .
      </p>
      <p className="text-white/70">
        Made by <span className="font-bold text-white">Destru</span>.
      </p>
    </div>
  );
}
