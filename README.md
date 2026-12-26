# ⛽ Où faire le plein

Code source de [ou-faire-le-plein.fr](https://ou-faire-le-plein.fr), un site pour comparer les prix des carburants dans les stations-service françaises : gazole, SP95, E10, SP98, E85 et GPLc.

<img width="1496" height="752" alt="Capture d’écran 2026-12-26 à 17 55 04" src="https://github.com/user-attachments/assets/b300b349-4d0c-4b6e-8095-f8cc0231d4d3" />

## Fonctionnalités

- Recherche par nom de commune, code postal ou géolocalisation
- Page par commune : les 5 stations les plus proches (à vol d’oiseau) et le prix le plus bas pour chaque carburant
- Page par département : prix moyens et 5 stations les moins chères par carburant
- Fiche par station : prix, horaires, services, carte et boutons d’itinéraire
- Blog, sitemap et données structurées pour le référencement

## Données

| Source | Utilisation |
| --- | --- |
| [data.economie.gouv.fr](https://data.economie.gouv.fr), jeu `prix-des-carburants-en-france-flux-instantane-v2` | Stations, prix, ruptures, horaires et services |
| [geo.api.gouv.fr](https://geo.api.gouv.fr) | Communes, départements et suggestions de recherche |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Fonds de carte, affichés avec Leaflet |
| `src/imports/stations.js` | Noms des stations, par identifiant |

Le site est **statique** : les prix sont récupérés au moment du build. Pour les actualiser, il faut le relancer, par exemple avec une tâche planifiée.

Sur la page d’accueil et les pages de département, les prix de plus de 7 jours sont écartés des classements et des moyennes, car ils sont sans doute abandonnés. Les prix des départements d’outre-mer ne figurent pas dans les données.

## Installation

Prérequis : Node.js 26 ou plus récent, et un accès à Internet. Aucune clé d’API n’est nécessaire.

```sh
git clone https://github.com/romainquencez/carburants.git
cd carburants
npm install
npm run dev
```

Le site est alors disponible sur <http://localhost:4321>.

## Build

Par défaut, `npm run build` écrit dans `/var/www/ou-faire-le-plein.fr` (voir `astro.config.mjs`). Pour construire et prévisualiser le site en local :

```sh
npm run build -- --outDir dist
npm run preview -- --outDir dist
```

Le site compte plusieurs dizaines de milliers de pages : le build peut prendre du temps.

## Structure du projet

```text
public/             logos des enseignes, favicon, image Open Graph
src/
├── components/     recherche, carte, fiche station…
├── content/blog/   articles en Markdown
├── functions/      distances, formats, prix récents, données structurées
├── imports/        récupération des données
├── layouts/        gabarit commun
├── pages/          routes du site
├── styles/         feuille de style globale
└── constants.ts    nom, URL, carburants, grandes villes
```

## Ajouter un article

Créez un fichier Markdown dans `src/content/blog/`. Son nom sert d’adresse à l’article.

```md
---
title: Titre de l’article
description: Résumé affiché dans la liste et en meta description
date: 2026-12-24
icone: Leaf
---
```

Le champ `icone` est facultatif : c’est le nom d’une icône [Lucide](https://lucide.dev/icons) (`Fuel` par défaut).

## Réutiliser le code

Pensez à remplacer :

- les identifiants Google Analytics et Google Tag Manager dans `src/layouts/Layout.astro` ;
- le nom et l’URL du site dans `src/constants.ts` ;
- le dossier de sortie dans `astro.config.mjs` ;
- les mentions légales dans `src/pages/mentions-legales.astro`.
