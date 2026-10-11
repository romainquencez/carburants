import {
  Baby, Banknote, Car, Caravan, Check, Coffee, CreditCard, Droplet, Flame, FlaskConical, Fuel, Gauge, KeyRound,
  Lamp, Package, PlugZap, Sandwich, ShoppingBag, ShoppingBasket, ShowerHead, Sparkles, SprayCan, Toilet, Truck,
  Utensils, WashingMachine, Wifi, Wrench,
} from 'lucide-static';

// icône Lucide de chaque service, tels que libellés par l'API (liste fermée)
const ICONES: Record<string, string> = {
  'Vente de gaz domestique (Butane, Propane)': Flame,
  'Automate CB 24/24': CreditCard,
  'Station de gonflage': Gauge,
  'Boutique alimentaire': ShoppingBasket,
  'Piste poids lourds': Truck,
  'DAB (Distributeur automatique de billets)': Banknote,
  'Boutique non alimentaire': ShoppingBag,
  'Carburant additivé': Sparkles,
  'Lavage automatique': Car,
  'Toilettes publiques': Toilet,
  'Lavage manuel': SprayCan,
  'Relais colis': Package,
  'Restauration à emporter': Sandwich,
  'Laverie': WashingMachine,
  'Location de véhicule': KeyRound,
  "Vente d'additifs carburants": FlaskConical,
  'Wifi': Wifi,
  'Services réparation / entretien': Wrench,
  'Restauration sur place': Utensils,
  'Bornes électriques': PlugZap,
  'Vente de fioul domestique': Droplet,
  'Vente de pétrole lampant': Lamp,
  'Espace bébé': Baby,
  'Bar': Coffee,
  'Douches': ShowerHead,
  'Aire de camping-cars': Caravan,
  'GNV': Fuel,
};

/** SVG de l'icône du service (coche générique pour un service inconnu), décoratif pour les lecteurs d'écran. */
export default function iconeService(service: string): string {
  return (ICONES[service] ?? Check).replace('<svg', '<svg aria-hidden="true" focusable="false"');
}
