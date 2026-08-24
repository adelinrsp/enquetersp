/**
 * Référentiel des questions du questionnaire de découverte terrain.
 *
 * Chaque question :
 *  - id        identifiant stable, sert de clé de réponse
 *  - section   regroupement dans le builder (cf. SECTIONS)
 *  - type      cf. TYPE_LABELS dans src/theme.js
 *  - required  question obligatoire
 *  - options   [{ id, label, icon?, hasInput?, inputPlaceholder? }]
 *  - showIf    { q, value } — affichage conditionnel sur la réponse d'une autre question
 */

export const SECTIONS = ['Profil', 'Projet', 'Énergie', 'Motivations', 'Freins', 'Concurrence', 'Budget', 'Timing'];

/** Raccourci de construction d'option. */
const o = (id, label, extra) => Object.assign({ id, label }, extra || {});

export const INIT_QUESTIONS = [
  // ── DÉCOUVERTE ──────────────────────────────────────────────
  { id:'temps_habitation', section:'Profil', type:'text', required:true,
    label:'Depuis combien de temps habitez-vous ici ?', placeholder:'Ex : 5 ans' },
  { id:'metier', section:'Profil', type:'text', required:true,
    label:'Quel est votre métier ?', placeholder:'Votre profession…' },
  { id:'tranche_age', section:'Profil', type:'single', layout:'grid', required:true,
    label:'Quel âge avez-vous ?',
    options:[o('25-35','25 - 35 ans',{icon:'user'}),o('36-50','36 - 50 ans',{icon:'user'}),o('51-65','51 - 65+ ans',{icon:'user'})] },
  { id:'avancement_projet', section:'Projet', type:'single', layout:'grid', required:true,
    label:'Où en êtes-vous dans votre projet ?',
    options:[o('projet_imminent','Projet imminent'),o('decouverte','Découverte'),o('compare','Je compare plusieurs installateurs'),o('attendais_vous',"Je n'attendais que vous")] },
  { id:'concerne_quoi', section:'Projet', type:'single', layout:'grid', required:true,
    label:'Votre projet concerne principalement :',
    options:[o('maison','Maison individuelle'),o('societe','Société'),o('autre','Autre',{hasInput:true,inputPlaceholder:'Précisez…'})] },
  { id:'consommation_actuelle', section:'Énergie', type:'consumption', required:true,
    label:'Quelle est votre consommation annuelle ?' },
  { id:'evolution_consommation', section:'Énergie', type:'multiple', layout:'grid', required:true,
    label:"Avez-vous prévu une évolution de consommation dans l'année ?",
    options:[o('rien','Rien de prévu',{icon:'ban'}),o('voiture_elec','Voiture élec',{icon:'car'}),o('piscine','Piscine',{icon:'waves'}),o('clim','Climatisation',{icon:'snowflake'}),o('chauffage','Chauffage / ECS',{icon:'thermometer'}),o('spa','SPA',{icon:'sparkles'}),o('autre','Autre',{icon:'plus',hasInput:true,inputPlaceholder:'Précisez…'})] },
  { id:'fournisseur_actuel', section:'Énergie', type:'text', required:true,
    label:'Quel est votre fournisseur actuel ?', placeholder:'EDF, Engie, TotalEnergies…' },
  { id:'deja_change_fournisseur', section:'Énergie', type:'single', required:true,
    label:'Avez-vous déjà changé de fournisseur ?',
    options:[o('oui','Oui',{icon:'check'}),o('non','Non',{icon:'x'})] },
  { id:'connaissance_stockage_surplus', section:'Énergie', type:'multiple', layout:'grid', required:true,
    label:'Connaissez-vous les différentes façons de valoriser votre surplus solaire ?',
    options:[o('revente','Revente'),o('batterie_physique','Batterie physique'),o('batterie_virtuelle','Batterie virtuelle'),o('rien','Rien de tout ça')] },
  { id:'batterie_physique', section:'Énergie', type:'single', layout:'grid', required:true,
    label:'Est-ce que vous souhaitez une batterie physique pour stocker votre surplus solaire ?',
    options:[o('oui','Oui'),o('non','Non'),o('sais_pas','Je ne sais pas')] },
  { id:'motivations_priorite', section:'Motivations', type:'priority', required:true,
    label:'Pourquoi voulez-vous poser des panneaux photovoltaïques ?',
    options:[o('facture','Réduction de la facture'),o('independance','Indépendance énergétique'),o('valorisation','Valorisation maison'),o('ecologie','Démarche écologique')] },
  { id:'attentes_partenaire', section:'Motivations', type:'priority', layout:'grid', required:true,
    label:'Quelles sont vos priorités dans ce projet ?',
    options:[o('qualite','Qualité'),o('reactivite','Réactivité'),o('transparence','Transparence'),o('confiance','Confiance'),o('securite','Sécurité'),o('expertise','Expertise Métier'),o('prix','Prix')] },
  { id:'attentes_rdv', section:'Motivations', type:'priority', layout:'grid', required:true,
    label:"Qu'attendez-vous de ce rendez-vous aujourd'hui ?",
    options:[o('rentabilite','Rentabilité'),o('etude_energetique','Une étude énergétique'),o('etude_financiere','Une étude financière'),o('devis','Un devis'),o('bon_partenaire','Trouver le bon partenaire'),o('securite','De la sécurité')] },
  { id:'pourquoi_pas_plus_tot', section:'Freins', type:'multiple', layout:'grid', required:true,
    label:'Pourquoi ne pas avoir réalisé ce projet plus tôt ?',
    options:[o('budget','Budget'),o('prestataire','Pas le bon prestataire'),o('pense','Pas pensé'),o('reputation','Mauvaise réputation'),o('rentable','Pas rentable'),o('attendais_rsp',"J'attendais RSP"),o('autre','Autre',{hasInput:true,inputPlaceholder:'Précisez…'})] },
  { id:'freins_specifiques', section:'Freins', type:'priority', layout:'grid', required:true,
    label:"Quels sont vos freins aujourd'hui ?",
    options:[o('aucun','Aucun'),o('prix','Le prix'),o('esthetique','Pas esthétique'),o('etancheite',"Problème d'étanchéité"),o('incendie','Peur des incendies'),o('sous_traitance','Crainte de la sous-traitance'),o('experience','Mauvaise expérience avec des artisans'),o('recyclage','Recyclage des panneaux')] },
  { id:'point_plus_important', section:'Freins', type:'single', layout:'grid', required:true,
    label:'Quel est le point le plus important pour vous ?',
    options:[o('prix','Prix'),o('qualite','Qualité'),o('local','Local'),o('sous_traitance','Pas de sous-traitance'),o('service','Service'),o('reactivite','Réactivité/Délais')] },
  { id:'deja_etudes_pv', section:'Concurrence', type:'single', required:true,
    label:"Avez-vous déjà fait d'autres études photovoltaïques ?",
    options:[o('oui','Oui',{icon:'check'}),o('non','Non',{icon:'x'})] },
  { id:'etudes_pv_qui', section:'Concurrence', type:'text', required:false,
    label:'Chez qui avez-vous fait ces études ?', placeholder:"Nom de l'installateur ou entreprise…",
    showIf:{ q:'deja_etudes_pv', value:'oui' } },
  { id:'etudes_pv_pourquoi_pas_signe', section:'Concurrence', type:'long-text', required:false,
    label:'Pourquoi ne pas les avoir signées ?', placeholder:"Raisons du refus ou de l'hésitation…",
    showIf:{ q:'deja_etudes_pv', value:'oui' } },
  { id:'connaissance_budgets', section:'Budget', type:'single', layout:'grid', required:true,
    label:"Connaissez-vous les budgets pour ce type d'installation ?",
    options:[o('moins_10k','Moins de 10 000 €'),o('moins_15k','Moins de 15 000 €'),o('moins_20k','Moins de 20 000 €'),o('plus_20k','Plus de 20 000 €'),o('unknown','Je ne sais pas')] },
  { id:'budget_prevu', section:'Budget', type:'single', required:true,
    label:'Avez-vous prévu un budget pour votre projet ?',
    options:[o('oui','Oui',{hasInput:true,inputPlaceholder:'Montant prévu en €…'}),o('non','Non')] },
  { id:'financement_envisage', section:'Budget', type:'single', layout:'grid', required:true,
    label:'Comment envisagez-vous le financement de votre projet ?',
    options:[o('comptant','Comptant',{icon:'money'}),o('financement','Financement',{icon:'bank'}),o('mix','Mix',{icon:'scale'}),o('je_sais_pas','Je ne sais pas')] },
  { id:'echeance_installation', section:'Timing', type:'single', layout:'grid', required:true,
    label:'Si le projet correspond à vos attentes, quand souhaiteriez-vous réaliser votre installation photovoltaïque ?',
    options:[o('immediat','Immédiatement'),o('1_mois','1 mois'),o('3_mois','3 mois'),o('6_mois','6 mois'),o('in_year',"Dans l'année")] },
  { id:'comment_connu', section:'Timing', type:'single', layout:'grid', required:true,
    label:'Comment nous avez-vous connu ?',
    options:[o('parrainage','Parrainage',{icon:'users'}),o('reseaux','Réseaux sociaux',{icon:'phone'}),o('google','Recherche Google',{icon:'search'}),o('autre','Autre',{icon:'chat',hasInput:true,inputPlaceholder:'Précisez…'})] },

];

/** Copie profonde du référentiel — évite de partager les objets options. */
export const cloneQuestions = (questions = INIT_QUESTIONS) =>
  questions.map((q) => ({
    ...q,
    options: (q.options || []).map((op) => ({ ...op })),
    hiddenBy: { ...(q.hiddenBy || {}) },
  }));
