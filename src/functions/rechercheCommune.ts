import slugify from "slugify";
import type {Commune, PointDeVente} from "../interfaces.ts";
import nearestN from "./nearest.ts";

const normaliser = (nom: string) => slugify(nom, {lower: true, strict: true});

/**
 * Prépare la recherche de la commune d'un point de vente : celle qui porte son nom de ville et son code postal.
 * La commune dont le centre est le plus proche n'est pas forcément la bonne (une station en limite de commune
 * peut être plus près du centre de la voisine) : on ne s'y rabat que si le nom ne correspond pas,
 * en privilégiant les communes du même code postal.
 */
export default function rechercheCommune(communes: Commune[]): (station: PointDeVente) => Commune | null {
  // index par code postal, pour ne pas parcourir les 35 000 communes pour chaque station
  const parCodePostal = new Map<string, Commune[]>();
  for (const commune of communes) {
    for (const cp of commune.codes_postaux) {
      if (!parCodePostal.has(cp)) parCodePostal.set(cp, []);
      parCodePostal.get(cp)!.push(commune);
    }
  }

  return (station) => {
    const candidates = parCodePostal.get(station.codePostal) ?? [];
    const ville = normaliser(station.ville ?? '');
    return candidates.find((c) => normaliser(c.nom) === ville)
      ?? nearestN(station, candidates.length > 0 ? candidates : communes, 1)[0]?.point
      ?? null;
  };
}
