/**
 * -- Communes
 */
export interface Commune {
  nom: string
  code: string
  codes_postaux: string[]
  latitude: number
  longitude: number
  codeDepartement: string
  slug: string
}

interface CentreAPI {
  type: string
  coordinates: number[]
}

export interface CommuneAPI {
  nom: string
  code: string
  codesPostaux: string[]
  centre: CentreAPI
  codeDepartement: string
}

/**
 * -- Départements
 */
export interface Departement {
  nom: string
  code: string
  slug: string
}

/**
 * -- Points de vente de carburants
 */
interface Jour {
  id: string
  nom: string
  ferme: string
}
interface Horaire {
  automate24: string
  jour: Jour[]
}
interface Service {
  service: string[]
}
interface Prix {
  nom: string
  id: number
  maj: string
  valeur: number
}
interface Rupture {
  nom: string
  id: number
  debut: string
  fin: string
  type: string
}
interface Geom {
  lon: number
  lat: number
}

export type NomCarburant = 'Gazole' | 'SP95' | 'SP98' | 'E10' | 'E85' | 'GPLc'

export interface Carburant {
  nom: NomCarburant
  prix: number | null
  maj: string | null
  rupture: 'temporaire' | 'definitive' | null
}

export interface Creneau {
  // heures au format « HH:MM », ex. « 08:00 »
  ouverture: string
  fermeture: string
}

export interface HorairesJour {
  jour: string
  ferme: boolean
  // créneaux d'ouverture de la journée ; vide si non communiqués
  creneaux: Creneau[]
}

export interface PointDeVente {
  id: number
  slug: string
  nom: string | null
  horairesJours: HorairesJour[]
  departement: string
  // code du département, ex. « 89 », « 2A » (null si inconnu)
  codeDepartement: string | null
  carburants: Carburant[]
  automate24: boolean
  latitude: number
  longitude: number
  codePostal: string
  adresse: string
  pop: string
  ville: string
  horaires: Horaire
  services: string[]
  prix: Prix[]
  geom: Geom
  gazole_maj: string
  gazole_prix: number
  sp95_maj: string
  sp95_prix: number
  e85_maj: string
  e85_prix: number
  gplc_maj: string
  gplc_prix: number
  e10_maj: string
  e10_prix: number
  sp98_maj: string
  sp98_prix: string
  e10_rupture_debut: string,
  e10_rupture_type: string,
  sp98_rupture_debut: string,
  sp98_rupture_type: string,
  sp95_rupture_debut: string,
  sp95_rupture_type: string,
  e85_rupture_debut: string,
  e85_rupture_type: string,
  gplc_rupture_debut: string,
  gplc_rupture_type: string,
  gazole_rupture_debut: string,
  gazole_rupture_type: string,
  carburants_disponibles: string[],
  carburants_indisponibles: string[],
  carburants_rupture_temporaire: string[],
  carburants_rupture_definitive: string,
  horaires_automate_24_24: string,
  services_service: string[],
  departement: string,
  code_departement: number,
  region: string,
  code_region: number,
  horaires_jour: null
}