/**
 * Agrégation des réponses brutes en indicateurs pour le tableau de bord.
 * Module pur : aucune dépendance à React ni à Firebase.
 */
import { labelize, parseFrDate, titleCase } from './format.js';

/** Tables de correspondance code → libellé, par question. */
const MAPS = {
  avancement: {
    compare: 'Compare plusieurs installateurs',
    decouverte: 'Découverte',
    prospect_reflexion: 'En réflexion',
    projet_imminent: 'Projet imminent',
    attendais_vous: 'Attendait un contact',
  },
  age: { '51-65': '51-65+ ans', '36-50': '36-50 ans', '25-35': '25-35 ans' },
  motivations: {
    facture: 'Réduction facture',
    valorisation: 'Valorisation du bien',
    independance: 'Indépendance énergétique',
    ecologie: 'Démarche écologique',
  },
  attentesPartenaire: {
    prix: 'Prix',
    confiance: 'Confiance',
    reactivite: 'Réactivité',
    securite: 'Sécurité',
    expertise: 'Expertise',
    qualite: 'Qualité',
    transparence: 'Transparence',
  },
  attentesRdv: {
    etude_financiere: 'Étude financière',
    devis: 'Devis',
    etude_energetique: 'Étude énergétique',
    bon_partenaire: 'Bon partenaire',
    rentabilite: 'Rentabilité',
    securite: 'Sécurité',
  },
  freins: {
    etancheite: 'Étanchéité',
    esthetique: 'Esthétique',
    sous_traitance: 'Sous-traitance',
    incendie: 'Risque incendie',
    experience: "Manque d'expérience",
    aucun: 'Aucun frein',
    recyclage: 'Recyclage',
    prix: 'Prix',
  },
  pointImportant: {
    prix: 'Prix',
    local: 'Entreprise locale',
    qualite: 'Qualité',
    service: 'Service',
    sous_traitance: 'Pas de sous-traitance',
    reactivite: 'Réactivité',
  },
  budget: {
    plus_20k: 'Plus de 20 000€',
    moins_20k: 'Moins de 20 000€',
    moins_15k: 'Moins de 15 000€',
    moins_10k: 'Moins de 10 000€',
    unknown: 'Ne sait pas',
  },
  financement: {
    comptant: 'Comptant',
    financement: 'Financement',
    indiscret: 'Ne souhaite pas répondre',
    mix: 'Mixte',
    je_sais_pas: 'Ne sait pas',
  },
  echeance: {
    '3_mois': 'Dans 3 mois',
    '1_mois': 'Dans 1 mois',
    immediat: 'Immédiat',
    '6_mois': 'Dans 6 mois',
    in_year: "Dans l'année",
  },
  commentConnu: { reseaux: 'Réseaux sociaux', autre: 'Autre', google: 'Google', parrainage: 'Parrainage' },
  evolution: {
    voiture_elec: 'Véhicule électrique',
    piscine: 'Piscine',
    autre: 'Autre',
    chauffage: 'Chauffage',
    rien: 'Aucun',
    clim: 'Climatisation',
    spa: 'Spa',
  },
  concerne: { maison: 'Maison individuelle', societe: 'Société', autre: 'Autre' },
  batterie: { oui: 'Oui', non: 'Non', sais_pas: 'Ne sait pas' },
  ouiNon: { oui: 'Oui', non: 'Non' },
  surplus: {
    revente: 'Revente',
    batterie_physique: 'Batterie physique',
    batterie_virtuelle: 'Batterie virtuelle',
    rien: 'Aucune',
  },
};

const PERIOD_DAYS = { '30d': 30, '3m': 91, '12m': 365 };

/** Filtre les réponses par commercial et par fenêtre temporelle. */
export function filterResponses(responses, commercialId, period) {
  const days = PERIOD_DAYS[period];
  const from = days ? Date.now() - days * 86400000 : null;
  return responses.filter((r) => {
    if (commercialId && r.commercialId !== commercialId) return false;
    if (from) {
      const d = parseFrDate(r.date);
      if (!d || d.getTime() < from) return false;
    }
    return true;
  });
}

const count = (arr, getter) => {
  const m = {};
  arr.forEach((r) => {
    const v = getter(r);
    if (v) m[v] = (m[v] || 0) + 1;
  });
  return m;
};

const countMulti = (arr, getter) => {
  const m = {};
  arr.forEach((r) => {
    (getter(r) || []).forEach((v) => {
      if (v) m[v] = (m[v] || 0) + 1;
    });
  });
  return m;
};

/** Comme countMulti, mais accepte aussi une chaîne « a, b, c ». */
const countSplit = (arr, getter) =>
  countMulti(arr, (r) => {
    const v = getter(r);
    if (Array.isArray(v)) return v;
    return String(v || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  });

const toPairs = (m, map) =>
  Object.entries(m)
    .map(([k, v]) => [labelize(k, map), v])
    .sort((a, b) => b[1] - a[1]);

/** Répartit des valeurs numériques dans des tranches ordonnées. */
function binned(values, binOf, order) {
  const m = {};
  values.forEach((v) => {
    const b = binOf(v);
    m[b] = (m[b] || 0) + 1;
  });
  return order.filter((b) => m[b]).map((b) => [b, m[b]]);
}

const CONSO_BINS = ['<5k', '5-8k', '8-12k', '12-16k', '16-20k', '>20k'];
const consoBinOf = (v) =>
  v < 5000 ? '<5k' : v < 8000 ? '5-8k' : v < 12000 ? '8-12k' : v < 16000 ? '12-16k' : v < 20000 ? '16-20k' : '>20k';

const FACTURE_BINS = ['<600 €', '600-1k €', '1k-1,5k €', '1,5k-2,5k €', '>2,5k €'];
const factureBinOf = (v) =>
  v < 600 ? '<600 €' : v < 1000 ? '600-1k €' : v < 1500 ? '1k-1,5k €' : v < 2500 ? '1,5k-2,5k €' : '>2,5k €';

const mean = (values) => (values.length ? Math.round(values.reduce((s, v) => s + v, 0) / values.length) : 0);
const positiveNumbers = (responses, key) =>
  responses.map((r) => r[key]).filter((v) => typeof v === 'number' && v > 0);

/** Agrège des champs texte libre en top N, en écartant les réponses vides. */
function countFreeText(responses, getter) {
  const m = {};
  responses.forEach((r) => {
    const v = titleCase(String(getter(r) || '').trim()).replace(/\s*\/\s*/g, ' / ');
    if (v && !/^(non|nsp|rien|aucun|\?)$/i.test(v)) m[v] = (m[v] || 0) + 1;
  });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}

/**
 * Construit l'objet d'analytics consommé par le dashboard.
 * Même forme que FALLBACK_ANALYTICS (src/data/seed.js).
 */
export function computeAnalytics(responses) {
  const consos = positiveNumbers(responses, 'consoKwh');
  const factures = positiveNumbers(responses, 'factureAnnuelle');

  const commercialMap = {};
  responses.forEach((r) => {
    const key = (r.commercial || '').trim();
    if (key) commercialMap[key] = (commercialMap[key] || 0) + 1;
  });

  return {
    total: responses.length,
    pv: responses.filter((r) => r.dejaEtudesPv === 'oui').length,
    imminent: responses.filter((r) => r.avancement === 'projet_imminent').length,
    reseaux: responses.filter((r) => r.commentConnu === 'reseaux').length,
    avgConso: mean(consos),
    avgFacture: mean(factures),
    consoBins: binned(consos, consoBinOf, CONSO_BINS),
    factureBins: binned(factures, factureBinOf, FACTURE_BINS),

    avancement: toPairs(count(responses, (r) => r.avancement), MAPS.avancement),
    age: toPairs(count(responses, (r) => r.age), MAPS.age),
    motivations: toPairs(countMulti(responses, (r) => r.motivations), MAPS.motivations),
    freins: toPairs(countMulti(responses, (r) => r.freins), MAPS.freins),
    attentesPartenaire: toPairs(countMulti(responses, (r) => r.attentesPartenaire), MAPS.attentesPartenaire),
    attentesRdv: toPairs(countMulti(responses, (r) => r.attentesRdv), MAPS.attentesRdv),
    pointImportant: toPairs(count(responses, (r) => r.pointImportant), MAPS.pointImportant),
    budgetConnaissance: toPairs(count(responses, (r) => r.connaissanceBudgets), MAPS.budget),
    financement: toPairs(count(responses, (r) => r.financement), MAPS.financement),
    echeance: toPairs(count(responses, (r) => r.echeance), MAPS.echeance),
    commentConnu: toPairs(count(responses, (r) => r.commentConnu), MAPS.commentConnu),
    evolution: toPairs(countSplit(responses, (r) => r.evolution), MAPS.evolution),
    concerneQuoi: toPairs(count(responses, (r) => r.concerneQuoi), MAPS.concerne),
    souhaiteBatterie: toPairs(count(responses, (r) => r.souhaiteBatterie), MAPS.batterie),
    changeFournisseur: toPairs(count(responses, (r) => r.dejaChangeFournisseur), MAPS.ouiNon),
    surplusConnu: toPairs(countSplit(responses, (r) => r.gestionSurplus), MAPS.surplus),

    metiers: countFreeText(responses, (r) => r.metier).slice(0, 10),
    fournisseurs: countFreeText(responses, (r) => r.fournisseur).slice(0, 8),
    commerciauxLive: Object.entries(commercialMap)
      .map(([key, cnt]) => [titleCase(key), cnt])
      .sort((a, b) => b[1] - a[1]),
  };
}
