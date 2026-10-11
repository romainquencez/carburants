// URL de l'API des PDV du gouvernement
import type {HorairesJour, PointDeVente} from "../interfaces.ts";
import slugify from "slugify";
import stations from "./stations";
import {CARBURANTS} from "../constants.ts";

const URL = 'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/exports/json'
// liste des PDV importés (permet un seul fetch au premier appel)
let pointsDeVente: PointDeVente[] = []

/**
 * Transforme les horaires bruts de l'API (chaîne JSON) en une ligne par jour.
 * Un jour « fermé » de l'API porte parfois un créneau factice (01.00 – 01.00) : il est ignoré.
 */
function parseHoraires(brut: string | null): HorairesJour[] {
  if (!brut) return [];
  const jours: any[] = JSON.parse(brut).jour ?? [];
  // « 08.00 » → « 08:00 »
  const heure = (h: string) => h.replace('.', ':');
  return jours.map((j) => ({
    jour: j['@nom'],
    ferme: j['@ferme'] === '1',
    creneaux: j['@ferme'] === '1' ? [] : [j.horaire ?? []].flat()
      .map((c: any) => ({ouverture: heure(c['@ouverture']), fermeture: heure(c['@fermeture'])})),
  }));
}

/**
 * Récupère les points de vente depuis l'API donnees.roulez-eco.fr, formatte les données et les ajoute à pointsDeVente.
 * Exemple d'un point de vente de l'API :
 * {
 *  "id": 89100001,
 *  "latitude": "4818300",
 *  "longitude": "330900",
 *  "cp": "89100",
 *  "pop": "R",
 *  "adresse": "84 ROUTE DE MAILLOT",
 *  "ville": "Sens",
 *  "horaires": {
 *    "@automate-24-24": "",
 *    "jour": [
 *      {"@id": "1", "@nom": "Lundi", "@ferme": ""},
 *      {"@id": "2", "@nom": "Mardi", "@ferme": ""},
 *      {"@id": "3", "@nom": "Mercredi", "@ferme": ""},
 *      {"@id": "4", "@nom": "Jeudi", "@ferme": ""},
 *      {"@id": "5", "@nom": "Vendredi", "@ferme": ""},
 *      {"@id": "6", "@nom": "Samedi", "@ferme": ""},
 *      {"@id": "7", "@nom": "Dimanche", "@ferme": ""}
 *    ]
 *  },
 *  "services": {
 *    "service": [
 *      "Toilettes publiques",
 *      "Location de v\u00e9hicule",
 *      "Vente de gaz domestique (Butane, Propane)",
 *      "Wifi",
 *      "DAB (Distributeur automatique de billets)"
 *    ]
 *  },
 *  "prix": [
 *    {"@nom": "Gazole", "@id": "1", "@maj": "2026-10-06 14:40:28", "@valeur": "2.389"},
 *    {"@nom": "E85", "@id": "3", "@maj": "2026-10-05 12:16:34", "@valeur": "0.909"},
 *    {"@nom": "E10", "@id": "5", "@maj": "2026-09-28 11:45:27", "@valeur": "2.209"},
 *    {"@nom": "SP98", "@id": "6", "@maj": "2026-09-28 11:42:00", "@valeur": "2.289"}
 *  ]",
 *  "rupture": [
 *    {"@nom": "GPLc", "@id": "4", "@debut": "2023-07-27 10:30:54", "@fin": "", "@type": "definitive"},
 *    {"@nom": "SP95", "@id": "2", "@debut": "2022-11-26 09:30:22", "@fin": "", "@type": "definitive"}
 *  ],
 *  "geom": {"lon": 3.309, "lat": 48.183},
 *  "gazole_maj": "2026-10-06T14:40:28+00:00",
 *  "gazole_prix": 2.389,
 *  "sp95_maj": null,
 *  "sp95_prix": null,
 *  "e85_maj": "2026-10-05T12:16:34+00:00",
 *  "e85_prix": 0.909,
 *  "gplc_maj": null,
 *  "gplc_prix": null,
 *  "e10_maj": "2026-09-28T11:45:27+00:00",
 *  "e10_prix": 2.209,
 *  "sp98_maj": "2026-09-28T11:42:00+00:00",
 *  "sp98_prix": 2.289,
 *  "e10_rupture_debut": null,
 *  "e10_rupture_type": null,
 *  "sp98_rupture_debut": null,
 *  "sp98_rupture_type": null,
 *  "sp95_rupture_debut": "2022-11-26T09:30:22+00:00",
 *  "sp95_rupture_type": "definitive",
 *  "e85_rupture_debut": null,
 *  "e85_rupture_type": null,
 *  "gplc_rupture_debut": "2023-07-27T10:30:54+00:00",
 *  "gplc_rupture_type": "definitive",
 *  "gazole_rupture_debut": null,
 *  "gazole_rupture_type": null,
 *  "carburants_disponibles": ["Gazole", "E85", "E10", "SP98"],
 *  "carburants_indisponibles": ["SP95", "GPLc"],
 *  "carburants_rupture_temporaire": null,
 *  "carburants_rupture_definitive": "SP95;GPLc",
 *  "horaires_automate_24_24": "Non",
 *  "services_service": [
 *    "Toilettes publiques",
 *    "Location de v\u00e9hicule",
 *    "Vente de gaz domestique (Butane, Propane)",
 *    "Wifi",
 *    "DAB (Distributeur automatique de billets)"
 *  ],
 *  "departement": "Yonne",
 *  "code_departement": "89",
 *  "region": "Bourgogne-Franche-Comt\u00e9",
 *  "code_region": "27",
 *  "horaires_jour": null
 *  }
 */
async function fetchPointsDeVente() {
  const response = await fetch(URL);
  const data: any[] = await response.json();
  data.forEach(item => {
    const nom = stations[item.id] ?? null;
    pointsDeVente.push({
      id: item.id,
      // ex. « carrefour-sens-89100001 » : l'id garantit l'unicité
      slug: slugify(`${nom ?? 'station'} ${item.ville ?? ''} ${item.id}`, {lower: true, strict: true}),
      // l'API fournit les coordonnées en degrés * 100000, sous forme de chaîne
      latitude: Number(item.latitude) / 100000,
      longitude: Number(item.longitude) / 100000,
      codePostal: item.cp,
      adresse: item.adresse,
      pop: item.pop,
      ville: item.ville,
      horaires: item.horaires,
      horairesJours: parseHoraires(item.horaires),
      departement: item.departement,
      // quelques stations n'ont pas de département : on le déduit du code postal (sauf en Corse, 2A ou 2B)
      codeDepartement: item.code_departement ?? (item.cp && !item.cp.startsWith('20') ? item.cp.slice(0, 2) : null),
      nom,
      services: item.services_service ?? [],
      automate24: item.horaires_automate_24_24 === 'Oui',
      // on ne garde que les carburants vendus ou en rupture
      carburants: CARBURANTS
        .map(({nom, champ}) => ({
          nom,
          prix: item[`${champ}_prix`] ?? null,
          maj: item[`${champ}_maj`] ?? null,
          rupture: item[`${champ}_rupture_type`] ?? null,
        }))
        .filter((c) => c.prix !== null || c.rupture !== null),
    })
  })
}

/**
 * Récupère les données la première fois, puis retourne les résultats.
 */
export default async function getPointsDeVente(): Promise<PointDeVente[]> {
  if (pointsDeVente.length === 0) {
    await fetchPointsDeVente()
  }
  return pointsDeVente
}