import type {PointDeVente} from "../interfaces.ts";

/**
 * Date du dernier relevé de la station : l'API date chaque prix séparément,
 * le dernier relevé est donc le plus récent d'entre eux (null si aucun prix daté).
 */
export default function dernierReleve(station: PointDeVente): string | null {
  return station.carburants
    .map((c) => c.maj)
    .filter((maj): maj is string => maj !== null)
    .reduce<string | null>((plusRecent, maj) => (!plusRecent || Date.parse(maj) > Date.parse(plusRecent) ? maj : plusRecent), null);
}
