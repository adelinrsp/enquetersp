/**
 * Conversion des réponses du formulaire vers le schéma « raw » historique,
 * celui de real_responses.json et du champ `raw` des documents `responses`.
 * C'est ce schéma que consomme src/lib/analytics.js.
 */
import { frTimestamp } from './format.js';

const join = (v) => (Array.isArray(v) ? v.join(', ') : v || '');
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const num = (v) => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? '' : Number(v));

/** Extrait les champs « Précisez… » (suffixés `__extra`) dans un objet dédié. */
const extractPrecisions = (answers) =>
  Object.keys(answers)
    .filter((k) => k.endsWith('__extra'))
    .reduce((m, k) => {
      if (answers[k]) m[k.replace('__extra', '')] = answers[k];
      return m;
    }, {});

export function answersToRaw(answers, user) {
  const a = answers || {};
  const conso = a.consommation_actuelle || {};
  return {
    date: frTimestamp(),
    commercial: user?.name || '',
    commercialId: user?.id || '',
    tempsHabitation: a.temps_habitation || '',
    metier: a.metier || '',
    age: a.tranche_age || '',
    avancement: a.avancement_projet || '',
    concerneQuoi: a.concerne_quoi || '',
    consoKwh: num(conso.kwh),
    factureAnnuelle: num(conso.euros),
    evolution: join(a.evolution_consommation),
    fournisseur: a.fournisseur_actuel || '',
    dejaChangeFournisseur: a.deja_change_fournisseur || '',
    gestionSurplus: join(a.connaissance_stockage_surplus),
    souhaiteBatterie: a.batterie_physique || '',
    motivations: list(a.motivations_priorite),
    attentesPartenaire: list(a.attentes_partenaire),
    attentesRdv: list(a.attentes_rdv),
    pourquoiPasPlusTot: list(a.pourquoi_pas_plus_tot),
    freins: list(a.freins_specifiques),
    pointImportant: a.point_plus_important || '',
    dejaEtudesPv: a.deja_etudes_pv || '',
    etudesPvQui: a.etudes_pv_qui || '',
    etudesPvPourquoiPasSigne: a.etudes_pv_pourquoi_pas_signe || '',
    connaissanceBudgets: a.connaissance_budgets || '',
    budgetPrevu: a.budget_prevu || '',
    montantBudgetPrevu: a['budget_prevu__extra'] || '',
    financement: a.financement_envisage || '',
    echeance: a.echeance_installation || '',
    commentConnu: a.comment_connu || '',
    precisions: extractPrecisions(a),
  };
}
