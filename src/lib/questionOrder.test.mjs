import { canonicalize, insertQuestion, moveQuestion, renumber } from './questionOrder.js';

const AB={Profil:'Pf',Projet:'Pj','Énergie':'En'};
const show = (qs) => qs.map(q => `${AB[q.section]||q.section}:${q.label}`).join(' ');
let pass = 0, fail = 0;
const check = (name, got, want) => {
  const ok = got === want;
  ok ? pass++ : fail++;
  console.log(`${ok ? '✅' : '❌'} ${name}`);
  if (!ok) console.log(`   attendu : ${want}\n   obtenu  : ${got}`);
};

const q = (label, section, order) => ({ id: label, label, section, order });

// Référentiel de départ, sections contiguës
let base = renumber([
  q('a','Profil',0), q('b','Profil',1), q('c','Profil',2),
  q('d','Projet',3), q('e','Projet',4),
  q('f','Énergie',5), q('g','Énergie',6),
]);
check('ordre initial', show(base), 'Pf:a Pf:b Pf:c Pj:d Pj:e En:f En:g');

// ── Le bug rapporté : une question ajoutée hors de sa section ──
// Ancien comportement : ajoutée en fin de tableau (order = length) alors que
// le builder la regroupait dans sa section → deux ordres divergents.
const legacy = canonicalize([...base, q('test','Projet',99)]);
check('question ajoutée tardivement rejoint sa section',
  show(legacy), 'Pf:a Pf:b Pf:c Pj:d Pj:e Pj:test En:f En:g');

// insertQuestion la place en fin de SA section, pas en fin de tableau
const ins = insertQuestion(base, q('test','Projet'));
check('insertQuestion place en fin de section',
  show(ins.questions), 'Pf:a Pf:b Pf:c Pj:d Pj:e Pj:test En:f En:g');
check('insertQuestion : order entre e(4) et f(5)', ins.question.order > 4 && ins.question.order <= 5, true);

// ── Déplacements ──
const mv = (qs, from, to) => moveQuestion(qs, from, to).questions;

check('descendre a (0) après d (3)', show(mv(base,0,3)), 'Pf:b Pf:c Pj:d Pj:a Pj:e En:f En:g');
check('monter g (6) tout en haut (to=-1)', show(mv(base,6,-1)), 'Pf:g Pf:a Pf:b Pf:c Pj:d Pj:e En:f');
check('monter e (4) après b (1)', show(mv(base,4,1)), 'Pf:a Pf:b Pf:e Pf:c Pj:d En:f En:g');
check('déplacement sur place ignoré', moveQuestion(base,2,2), null);
check('déplacement vers son propre voisin ignoré', moveQuestion(base,2,1), null);

// ── Une seule écriture par déplacement ──
const r = moveQuestion(base, 0, 3);
check('un seul document modifié', r.moved !== null && r.renumbered === false, true);

// ── Idempotence de canonicalize ──
const once = canonicalize(base), twice = canonicalize(once);
check('canonicalize idempotent', show(once) === show(twice), true);

// ── Invariant clé : sections toujours contiguës ──
const contiguous = (qs) => {
  const seen = [];
  for (const x of qs) if (seen[seen.length-1] !== x.section) {
    if (seen.includes(x.section)) return false;
    seen.push(x.section);
  }
  return true;
};
let stress = base;
for (let i=0;i<300;i++){
  const from = Math.floor(Math.random()*stress.length);
  const to = Math.floor(Math.random()*(stress.length+1))-1;
  const res = moveQuestion(stress, from, to);
  if (res) stress = res.questions;
}
check('sections contiguës après 300 déplacements aléatoires', contiguous(stress), true);
check('aucune question perdue', stress.length, base.length);

console.log(`\n${pass} réussis, ${fail} échoués`);
process.exit(fail ? 1 : 0);
