import slugify from "slugify";

/**
 * Slug de la page d'une commune : code département - nom, ex. « 89-sens ».
 * Partagé entre la génération des pages et la recherche de la page d'accueil (navigateur),
 * qui doivent produire exactement le même slug.
 */
export default function slugCommune(nom: string, codeDepartement: string): string {
  return `${codeDepartement}-${slugify(nom, {lower: true})}`;
}
