/**
 * Données de repli et référentiels de comptes.
 *
 * DEFAULT_COMMERCIAUX      liste utilisée tant que Firestore n'a pas répondu
 * ADMIN_EMAILS             emails ayant accès au dashboard et à la gestion des comptes
 * FALLBACK_ANALYTICS       agrégats figés (export historique de 242 réponses),
 *                          affichés quand aucune réponse live n'est disponible
 */

export const DEFAULT_COMMERCIAUX = [
  { id:'c1', name:'Morgan Legal',     email:'legal@rhonesolairepro.fr',     active:true, responses:123, completion:97 },
  { id:'c2', name:'Pierre Bourgeois', email:'bourgeois@rhonesolairepro.fr', active:true, responses:22,  completion:97 },
  { id:'c3', name:'JC Grandjean',     email:'grandjean@rhonesolairepro.fr', active:true, responses:81,  completion:96 },
  { id:'c4', name:'Vincent Jourdan',  email:'jourdan@rhonesolairepro.fr',   active:true, responses:26,  completion:100 },
];
export const ADMIN_EMAILS = ['malerba@rhonesolairepro.fr','joanne@rhonesolairepro.fr','mazzi@rhonesolairepro.fr','marketing@rhonesolairepro.fr'];
// Aggregated from the real questionnaire response export (242 réponses)
export const FALLBACK_ANALYTICS = {
  total:242, pv:145, avgConso:10643, imminent:95, reseaux:87,
  avancement:[['Projet imminent',95],['Compare',72],['Découverte',66],['Réflexion',9]],
  age:[['36-50 ans',119],['51-65 ans',110],['25-35 ans',13]],
  motivations:[['Facture',226],['Indépendance',164],['Valorisation',83],['Écologie',78]],
  freins:[['Prix',123],['Aucun',84],['Étanchéité',48],['Incendie',35],['Sous-traitance',32],['Expérience',20],['Esthétique',19],['Recyclage',4]],
  attentesPartenaire:[['Qualité',212],['Prix',196],['Expertise',160],['Confiance',153],['Sécurité',132],['Transparence',131],['Réactivité',119]],
  attentesRdv:[['Devis',202],['Rentabilité',150],['Étude énergétique',143],['Bon partenaire',125],['Étude financière',120],['Sécurité',67]],
  pointImportant:[['Qualité',119],['Prix',71],['Local',20],['Service',16],['Sous-traitance',12],['Réactivité',4]],
  budgetConnaissance:[['<15k€',101],['<20k€',51],['Ne sait pas',39],['<10k€',29],['Comptant',10],['>20k€',7],['Financement',3],['Mix',2]],
  financement:[['Comptant',104],['Financement',59],['Mix',38],['Indiscret',13],['Ne sait pas',13]],
  echeance:[['3 mois',59],['Immédiat',57],["Dans l'année",51],['6 mois',37],['1 mois',20]],
  commentConnu:[['Réseaux sociaux',87],['Parrainage',64],['Google',31],['Autre',17]],
  consoBins:[['<5k',16],['5-8k',44],['8-12k',95],['12-16k',54],['16-20k',11],['>20k',15]],
  evolution:[['Aucun',105],['Voiture élec.',50],['Clim',34],['Chauffage',29],['Autre',22],['Piscine',10],['Spa',5]],
};

export const isAdminEmail = (email) => ADMIN_EMAILS.includes(String(email || '').trim().toLowerCase());
