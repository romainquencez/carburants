export const SITE_NAME = "Où faire mon plein";
export const URL = "https://www.ou-faire-mon-plein.fr"
export const DESCRIPTION = "Prix des carburants par région, département et commune.";

// carburants dans l'ordre d'affichage, avec le préfixe des champs de l'API
export const CARBURANTS = [
  {nom: 'Gazole', champ: 'gazole'},
  {nom: 'SP95', champ: 'sp95'},
  {nom: 'E10', champ: 'e10'},
  {nom: 'SP98', champ: 'sp98'},
  {nom: 'E85', champ: 'e85'},
  {nom: 'GPLc', champ: 'gplc'},
] as const;

// 10 communes les plus peuplées (geo.api.gouv.fr), liées depuis le pied de page
export const GRANDES_VILLES = [
  {nom: 'Paris', slug: '75-paris'},
  {nom: 'Marseille', slug: '13-marseille'},
  {nom: 'Lyon', slug: '69-lyon'},
  {nom: 'Toulouse', slug: '31-toulouse'},
  {nom: 'Nice', slug: '06-nice'},
  {nom: 'Nantes', slug: '44-nantes'},
  {nom: 'Montpellier', slug: '34-montpellier'},
  {nom: 'Strasbourg', slug: '67-strasbourg'},
  {nom: 'Bordeaux', slug: '33-bordeaux'},
  {nom: 'Lille', slug: '59-lille'},
] as const;
