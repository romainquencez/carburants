// logos disponibles dans public/logos, avec le motif qui reconnaît la marque dans le nom de la station.
// Les noms de stations.js sont saisis librement (« Super U », « La station u », « E. Leclerc »,
// « Station service Intermarché »…) : on les compare une fois normalisés, mot par mot.
// L'ordre compte : la première marque reconnue l'emporte.
const MARQUES: { logo: string, motif: RegExp }[] = [
  {logo: 'totalenergies', motif: /\btotal(energies?)?\b/},
  {logo: 'leclerc', motif: /\bleclerc\b/},
  // « Ma station (Ex-Netto) » n'est plus une Netto
  {logo: 'netto', motif: /(?<!\bex )\bnetto\b/},
  {logo: 'intermarche', motif: /\bintermarche\b|\bmousquetaires?\b/},
  {logo: 'carrefour', motif: /\bcarrefour\b/},
  {logo: 'auchan', motif: /\bauchan\b/},
  {logo: 'avia', motif: /\bavia(xpress)?\b/},
  {logo: 'esso', motif: /\besso\b/},
  {logo: 'eni', motif: /\b(eni|agip)\b/},
  {logo: 'bp', motif: /\bbp\b/},
  {logo: 'shell', motif: /\bshell\b/},
  {logo: 'dyneff', motif: /\bd[iy]neff\b/},
  {logo: 'casino', motif: /\bcasino\b/},
  {logo: 'cora', motif: /\bcora\b/},
  {logo: 'spar', motif: /\bspar\b/},
  {logo: 'gulf', motif: /\bgulf\b/},
  // Super U, Système U, Hyper U, U Express, Station U…
  {logo: 'u', motif: /\bu\b/},
];

/** « Station-service Intermarché » → « station service intermarche » */
const normaliser = (nom: string) =>
  nom.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Chemin du logo de la marque de la station, ou null si aucune marque connue n'est reconnue. */
export default function logoMarque(nom: string | null): string | null {
  if (!nom) return null;
  const n = normaliser(nom);
  const marque = MARQUES.find(({motif}) => motif.test(n));
  return marque ? `/logos/${marque.logo}.svg` : null;
}
