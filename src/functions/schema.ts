import type {CollectionEntry} from "astro:content";
import type {PointDeVente} from "../interfaces.ts";
import {SITE_NAME, URL} from "../constants.ts";
import {adresseLisible} from "./format.ts";
import logoMarque from "./marque.ts";

/**
 * Données structurées schema.org (JSON-LD) des pages.
 * Chaque page publie un seul graphe : le site, l'éditeur, la page, son fil d'Ariane et son contenu propre,
 * reliés entre eux par leurs @id.
 */

export type Noeud = Record<string, unknown>;

export interface Etape {
  nom: string
  // absent pour la page courante, dernière étape du fil
  url?: string
}

/** URL absolue d'un chemin du site. */
export const absolue = (chemin: string) => new globalThis.URL(chemin, URL).href;

export const ID_SITE = `${URL}/#site`;
export const ID_EDITEUR = `${URL}/#editeur`;

export function site(): Noeud {
  return {
    '@type': 'WebSite',
    '@id': ID_SITE,
    url: `${URL}/`,
    name: SITE_NAME,
    inLanguage: 'fr-FR',
    publisher: {'@id': ID_EDITEUR},
  };
}

export function editeur(): Noeud {
  return {
    '@type': 'Organization',
    '@id': ID_EDITEUR,
    name: SITE_NAME,
    url: `${URL}/`,
    logo: {'@type': 'ImageObject', url: absolue('/logo.svg')},
  };
}

/** Fil d'Ariane ; la dernière étape (page courante) prend l'URL de la page. */
export function filAriane(etapes: Etape[], urlPage: string): Noeud {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${urlPage}#fil-ariane`,
    itemListElement: etapes.map((etape, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: etape.nom,
      item: etape.url ? absolue(etape.url) : urlPage,
    })),
  };
}

const JOURS: Record<string, string> = {
  Lundi: 'Monday', Mardi: 'Tuesday', Mercredi: 'Wednesday', Jeudi: 'Thursday',
  Vendredi: 'Friday', Samedi: 'Saturday', Dimanche: 'Sunday',
};

/** Station-service : adresse, position, horaires, services et prix au litre de chaque carburant. */
export function station(pdv: PointDeVente, {detail}: { detail: boolean }): Noeud {
  const url = absolue(`/points-de-vente/${pdv.slug}`);
  const logo = logoMarque(pdv.nom);
  const noeud: Noeud = {
    '@type': 'GasStation',
    '@id': `${url}#station`,
    name: pdv.nom ?? `Station-service ${adresseLisible(pdv.ville)}`.trim(),
    url,
    address: {
      '@type': 'PostalAddress',
      streetAddress: adresseLisible(pdv.adresse),
      postalCode: pdv.codePostal,
      addressLocality: adresseLisible(pdv.ville) || undefined,
      addressCountry: 'FR',
    },
    geo: {'@type': 'GeoCoordinates', latitude: pdv.latitude, longitude: pdv.longitude},
    ...(pdv.nom && {brand: {'@type': 'Brand', name: pdv.nom}}),
    ...(logo && {image: absolue(logo), logo: absolue(logo)}),
  };
  if (!detail) return noeud;

  // créneaux connus uniquement : un jour fermé ou non renseigné n'est pas déclaré
  const horaires = pdv.horairesJours.flatMap((j) => j.ferme ? [] : j.creneaux.map((c) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: `https://schema.org/${JOURS[j.jour]}`,
    opens: c.ouverture,
    closes: c.fermeture,
  })));
  // prix au litre, au moment du dernier relevé de chaque carburant.
  // Pas de « Product » imbriqué : Google le validerait comme une fiche produit (avis ou note exigés)
  // et signalerait une erreur dans Search Console pour chaque station.
  const offres = pdv.carburants.filter((c) => c.prix !== null && !c.rupture).map((c) => ({
    '@type': 'Offer',
    name: c.nom,
    category: 'Carburant',
    price: c.prix,
    priceCurrency: 'EUR',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: c.prix,
      priceCurrency: 'EUR',
      unitCode: 'LTR',
      unitText: 'litre',
    },
    // les dates de l'API sont en heure de Paris malgré leur suffixe « +00:00 » (voir format.ts)
    ...(c.maj && {validFrom: c.maj.slice(0, 19)}),
  }));

  return {
    ...noeud,
    ...(horaires.length > 0 && {openingHoursSpecification: horaires}),
    ...(pdv.services.length > 0 && {
      amenityFeature: pdv.services.map((service) => ({'@type': 'LocationFeatureSpecification', name: service, value: true})),
    }),
    ...(offres.length > 0 && {makesOffer: offres}),
  };
}

/** Liste ordonnée de stations (page d'une commune). */
export function listeStations(stations: PointDeVente[], urlPage: string, nom: string): Noeud {
  return {
    '@type': 'ItemList',
    '@id': `${urlPage}#stations`,
    name: nom,
    numberOfItems: stations.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: stations.map((pdv, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: station(pdv, {detail: false}),
    })),
  };
}

/** Article du blog. */
export function article(entree: CollectionEntry<'blog'>, urlPage: string): Noeud {
  const date = entree.data.date.toISOString().slice(0, 10);
  return {
    '@type': 'BlogPosting',
    '@id': `${urlPage}#article`,
    headline: entree.data.title,
    description: entree.data.description,
    datePublished: date,
    dateModified: date,
    inLanguage: 'fr-FR',
    mainEntityOfPage: {'@id': urlPage},
    author: {'@id': ID_EDITEUR},
    publisher: {'@id': ID_EDITEUR},
    isPartOf: {'@type': 'Blog', '@id': absolue('/blog') + '#blog', name: `Blog ${SITE_NAME}`, url: absolue('/blog')},
  };
}

/** Le blog et ses articles. */
export function blog(articles: CollectionEntry<'blog'>[]): Noeud {
  return {
    '@type': 'Blog',
    '@id': absolue('/blog') + '#blog',
    name: `Blog ${SITE_NAME}`,
    url: absolue('/blog'),
    inLanguage: 'fr-FR',
    publisher: {'@id': ID_EDITEUR},
    blogPost: articles.map((a) => ({
      '@type': 'BlogPosting',
      '@id': `${absolue(`/blog/${a.id}`)}#article`,
      headline: a.data.title,
      url: absolue(`/blog/${a.id}`),
      datePublished: a.data.date.toISOString().slice(0, 10),
    })),
  };
}

/** Graphe JSON-LD sérialisé, sûr à insérer dans une balise <script>. */
export function serialiser(noeuds: Noeud[]): string {
  return JSON.stringify({'@context': 'https://schema.org', '@graph': noeuds}).replace(/</g, '\\u003c');
}
