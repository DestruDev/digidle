/** Portrait path `/images/digimon/<slug>.png` → matching silhouette asset. */
export function getDigimonSilhouetteImage(portraitImage: string): string {
  return portraitImage.replace("/images/digimon/", "/images/digimonsilhouettes/");
}
