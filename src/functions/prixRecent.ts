// au-delà, un prix est sans doute abandonné par la station
export const AGE_MAX_JOURS = 7;

/**
 * Le prix a-t-il été mis à jour il y a moins de 7 jours ?
 * Une station qui ne met plus ses prix à jour garde souvent le prix le plus bas (les prix ont monté depuis) :
 * on écarte ces prix des classements et des moyennes pour éviter les faux « moins chers ».
 * Le site est statique : l'âge est compté à la génération de la page.
 */
export default function prixRecent(maj: string | null): boolean {
  return maj !== null && Date.now() - Date.parse(maj) < AGE_MAX_JOURS * 24 * 60 * 60 * 1000;
}
