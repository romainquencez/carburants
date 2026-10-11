import slugify from "slugify";
import type {Departement} from "../interfaces.ts";

// URL de l'API des départements du gouvernement
const URL = 'https://geo.api.gouv.fr/departements?fields=nom,code&format=json';
// liste des départements importés (permet un seul fetch au premier appel)
let departements: Departement[] = []

/**
 * Slug de la page d'un département : code - nom, ex. « 89-yonne », « 21-cote-dor ».
 */
export const slugDepartement = (nom: string, code: string) => `${code}-${slugify(nom, {lower: true, strict: true})}`;

/**
 * Récupère les départements français depuis l'API geo.api.gouv.fr.
 * Exemple de format de l'API : {"nom": "Yonne", "code": "89"}
 */
async function fetchDepartements() {
  const response = await fetch(URL);
  const data: { nom: string, code: string }[] = await response.json();
  departements = data.map(({nom, code}) => ({nom, code, slug: slugDepartement(nom, code)}));
}

/**
 * Récupère les données la première fois, puis retourne les résultats.
 */
export default async function getDepartements(): Promise<Departement[]> {
  if (departements.length === 0) {
    await fetchDepartements()
  }
  return departements
}
