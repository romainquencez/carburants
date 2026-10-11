import type {PointDeVente} from "../interfaces.ts";

const toRad = (d: number) => (d * Math.PI) / 180;
const KM_PER_DEG = 111.195;

interface Position {
  latitude: number
  longitude: number
}

export interface Proche<T> {
  point: T
  distanceKm: number
}

export type PointDeVenteProche = Proche<PointDeVente>

/**
 * Retourne les `count` points les plus proches de l'origine (par exemple les points de vente d'une commune,
 * ou la commune d'un point de vente) avec leur distance en km, du plus proche au plus éloigné.
 * Utilise une approximation équirectangulaire (suffisante pour classer des distances).
 */
export default function nearestN<T extends Position>(origin: Position, points: T[], count = 5): Proche<T>[] {
  if (count <= 0) return [];

  const k = Math.cos(toRad(origin.latitude));
  const best: { point: T, d2: number }[] = []; // trié par d2 croissant, taille <= count

  for (const p of points) {
    // Ignore les points sans coordonnées exploitables
    if (!Number.isFinite(p.latitude) || !Number.isFinite(p.longitude)) continue;

    const dx = (p.longitude - origin.longitude) * k;
    const dy = p.latitude - origin.latitude;
    const d2 = dx * dx + dy * dy;

    // Liste pleine et point plus loin que le pire retenu : on ignore
    if (best.length === count && d2 >= best[count - 1].d2) continue;

    // Insertion à la bonne position
    let i = best.length;
    while (i > 0 && best[i - 1].d2 > d2) i--;
    best.splice(i, 0, {point: p, d2});

    if (best.length > count) best.pop();
  }

  return best.map(({point, d2}) => ({
    point,
    distanceKm: Math.sqrt(d2) * KM_PER_DEG,
  }));
}
