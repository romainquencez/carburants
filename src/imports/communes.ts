import type {Commune, CommuneAPI} from "../interfaces.ts";
import slugCommune from "../functions/slugCommune.ts";

// URL de l'API des communes du gouvernement
const URL = 'https://geo.api.gouv.fr/communes?fields=nom,code,codesPostaux,centre,codeDepartement&format=json';
// liste des communes importées (permet un seul fetch au premier appel)
let communes: Commune[] = []

/**
 * Récupère les communes françaises depuis l'API geo.api.gouv.fr, formatte les données et les ajoute à communes.
 * Exemple de format de l'API des communes :
 * {
 *    "nom": "Saint-Baraing",
 *    "code": "39477",
 *    "codesPostaux": [
 *    "39120"
 *    ],
 *    "centre": {
 *    "type": "Point",
 *    "coordinates": [5.437, 46.9859]
 *    },
 *   "codeDepartement": "39"
 * }
 */
async function fetchCommunes() {
  const response = await fetch(URL);
  const data: CommuneAPI[] = await response.json();

  data.forEach(item => {
    communes.push({
      nom: item.nom,
      code: item.code,
      codes_postaux: item.codesPostaux ?? [],
      latitude: item.centre.coordinates[1],
      longitude: item.centre.coordinates[0],
      codeDepartement: item.codeDepartement,
      slug: slugCommune(item.nom, item.codeDepartement),
    })
  })
}

/**
 * Récupère les données la première fois, puis retourne les résultats.
 */
export default async function getCommunes(): Promise<Commune[]> {
  if (communes.length === 0) {
    await fetchCommunes()
  }
  return communes
}