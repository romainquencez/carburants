const prixFormat = new Intl.NumberFormat('fr-FR', {style: 'currency', currency: 'EUR', minimumFractionDigits: 3});
const distanceFormat = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});
// Les dates de l'API sont en heure de Paris malgré leur suffixe « +00:00 » (le champ « prix » brut
// donne « 2026-10-06 14:40:28 » pour un « gazole_maj » à « 2026-10-06T14:40:28+00:00 ») :
// on les formate donc en UTC pour restituer l'heure telle quelle, sans décalage.
const dateHeureFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
});
const dateFormat = new Intl.DateTimeFormat('fr-FR', {day: 'numeric', month: 'short', timeZone: 'UTC'});

/** 2.389 → « 2,389 € » */
export const formatPrix = (prix: number) => prixFormat.format(prix);

/** 0.82 → « 820 m », 12.34 → « 12,3 km » */
export const formatDistance = (km: number) =>
  km < 1 ? `${Math.round(km * 100) * 10} m` : `${distanceFormat.format(km)} km`;

/** date ISO de mise à jour → « maj 6 oct. » */
export const formatMaj = (iso: string) => `maj ${dateFormat.format(new Date(iso))}`;

/** créneau d'ouverture → « 08h00 – 12h00 » */
export const formatCreneau = ({ouverture, fermeture}: {ouverture: string, fermeture: string}) =>
  `${ouverture.replace(':', 'h')} – ${fermeture.replace(':', 'h')}`;

/** date de l'API → « 10 octobre 2026 à 14:40 » (heure de Paris) */
export const formatDateHeure = (iso: string) => dateHeureFormat.format(new Date(iso));

const generationJour = new Intl.DateTimeFormat('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Paris'});
const generationHeure = new Intl.DateTimeFormat('fr-FR', {hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris'});

/** vraie date (pas une date de l'API) → « 11/10/2026 à 12:04 », à l'heure de Paris */
export const formatGeneration = (date: Date) => `${generationJour.format(date)} à ${generationHeure.format(date)}`;

/** date de l'API → « 2026-10-06T14:40:28 », heure locale sans le faux décalage, pour l'attribut datetime */
export const dateLocale = (iso: string) => iso.slice(0, 19);

const datePublicationFormat = new Intl.DateTimeFormat('fr-FR', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});

/** date d'un article (minuit UTC) → « 10 octobre 2026 » */
export const formatDatePublication = (date: Date) => datePublicationFormat.format(date);

/** « Carrefour Market » → « CM », « Total » → « TO » */
export function initiales(nom: string) {
  const mots = nom.split(/[\s.\-]+/).filter(Boolean);
  return (mots.length > 1 ? mots[0][0] + mots[1][0] : nom.slice(0, 2)).toUpperCase();
}

// mots qui restent en minuscules dans une adresse, sauf en début d'adresse
const MOTS_MINUSCULES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'lès', 'et', 'à', 'au', 'aux', 'sur', 'sous', 'en']);
// sigles courants des adresses (route nationale, zone d'activité, centre commercial…), gardés en majuscules
const SIGLES = new Set(['rn', 'rd', 'cd', 'zac', 'za', 'zae', 'zi', 'cc', 'ccial', 'bp']);

/**
 * Adresse saisie tout en majuscules par la station → casse normale :
 * « 3-5 AVENUE DE LA PORTE D'ASNIERES » → « 3-5 Avenue de la Porte d'Asnieres ». Les autres adresses sont inchangées.
 * Certaines stations n'ont ni adresse ni ville dans l'API : chaîne vide.
 */
export function adresseLisible(adresse: string | null): string {
  if (!adresse) return '';
  if (adresse !== adresse.toUpperCase()) return adresse;
  return adresse.toLowerCase().replace(/[\p{L}]+/gu, (mot, position) => {
    if (SIGLES.has(mot)) return mot.toUpperCase();
    if (position > 0 && MOTS_MINUSCULES.has(mot)) return mot;
    // « d'asnieres » : l'élision reste en minuscules, le mot suivant prend la majuscule
    return mot.length === 1 && "dl".includes(mot) && adresse[position + 1] === "'" ? mot : mot[0].toUpperCase() + mot.slice(1);
  });
}
