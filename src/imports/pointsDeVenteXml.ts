// URL de l'API des PDV du gouvernement
import type {PointDeVente} from "../interfaces.ts";
import AdmZip from "adm-zip";
import { XMLParser } from "fast-xml-parser";
import slugify from "slugify";

const URL = 'https://donnees.roulez-eco.fr/opendata/instantane_ruptures'
// liste des PDV importés (permet un seul fetch au premier appel)
let pointsDeVente: PointDeVente[] = []

/**
 * Récupère les points de vente depuis l'API donnees.roulez-eco.fr, formatte les données et les ajoute à pointsDeVente.
 * Exemple d'un point de vente de l'API :
 * <pdv id="89100001" latitude="4818300" longitude="330900" cp="89100" pop="R">
 *     <adresse>84 ROUTE DE MAILLOT</adresse>
 *     <ville>SENS</ville>
 *     <horaires automate-24-24="">
 *       <jour id="1" nom="Lundi" ferme=""/>
 *       <jour id="2" nom="Mardi" ferme=""/>
 *       <jour id="3" nom="Mercredi" ferme=""/>
 *       <jour id="4" nom="Jeudi" ferme=""/>
 *       <jour id="5" nom="Vendredi" ferme=""/>
 *       <jour id="6" nom="Samedi" ferme=""/>
 *       <jour id="7" nom="Dimanche" ferme=""/>
 *     </horaires>
 *     <services>
 *       <service>Toilettes publiques</service>
 *       <service>Location de véhicule</service>
 *       <service>Vente de gaz domestique (Butane, Propane)</service>
 *       <service>Wifi</service>
 *       <service>DAB (Distributeur automatique de billets)</service>
 *     </services>
 *     <prix nom="Gazole" id="1" maj="2026-10-06 14:40:28" valeur="2.389"/>
 *     <prix nom="E85" id="3" maj="2026-10-05 12:16:34" valeur="0.909"/>
 *     <prix nom="E10" id="5" maj="2026-09-28 11:45:27" valeur="2.209"/>
 *     <prix nom="SP98" id="6" maj="2026-09-28 11:42:00" valeur="2.289"/>
 *     <rupture nom="GPLc" id="4" debut="2023-07-27 10:30:54" fin="" type="definitive"/>
 *     <rupture nom="SP95" id="2" debut="2022-11-26 09:30:22" fin="" type="definitive"/>
 *   </pdv>
 */
async function fetchPointsDeVente() {
  const response = await fetch(URL);
  const zip = new AdmZip(Buffer.from(await res.arrayBuffer()));

  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    // Force toujours un tableau, même s'il n'y a qu'un seul élément
    isArray: (nom) => ["pdv", "rupture"].includes(nom),
  });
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