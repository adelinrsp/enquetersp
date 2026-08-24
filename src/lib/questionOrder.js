/**
 * Ordre canonique des questions — source de vérité unique, partagée par le
 * builder et le formulaire.
 *
 * Règle : les questions sont triées par section (dans l'ordre de SECTIONS),
 * puis par leur champ `order` au sein de la section. Les sections sont donc
 * contiguës par construction, ce qui garantit que l'ordre d'affichage du
 * builder est exactement l'ordre de passation du formulaire.
 *
 * `order` est un nombre **fractionnaire** : insérer ou déplacer une question
 * lui attribue une valeur entre ses deux voisines, sans renuméroter les
 * autres. Une seule écriture Firestore par déplacement, au lieu d'un batch
 * sur tout le référentiel.
 */
import { SECTIONS } from '../data/questions.js';

/** Position d'une section dans le questionnaire ; inconnue ⇒ rejetée à la fin. */
const rank = (section) => {
  const i = SECTIONS.indexOf(section);
  return i === -1 ? SECTIONS.length : i;
};

/**
 * Trie selon l'ordre canonique. Idempotent, et ne réécrit aucun `order` :
 * appelable après chaque mutation sans générer d'écriture.
 */
export function canonicalize(questions) {
  return [...questions].sort((a, b) => {
    const bySection = rank(a.section) - rank(b.section);
    if (bySection !== 0) return bySection;
    return (a.order ?? 0) - (b.order ?? 0);
  });
}

/** En deçà de cet écart, les `order` fractionnaires deviennent imprécis. */
const MIN_GAP = 1e-6;

/**
 * Calcule un `order` entre deux bornes. `lo`/`hi` valent null quand la
 * question atterrit en tête ou en queue de sa section.
 * Retourne null si l'écart est trop faible : il faut alors renuméroter.
 */
function orderBetween(lo, hi) {
  if (lo == null && hi == null) return 0;
  if (lo == null) return hi - 1;
  if (hi == null) return lo + 1;
  if (hi - lo < MIN_GAP) return null;
  return (lo + hi) / 2;
}

/** Renumérote tout le référentiel en entiers 0..n-1 (dernier recours). */
export function renumber(questions) {
  return canonicalize(questions).map((q, order) => ({ ...q, order }));
}

/**
 * Place une nouvelle question en fin de sa propre section.
 * Retourne { questions, question } — la question porte son `order` définitif.
 */
export function insertQuestion(questions, question) {
  const inSection = questions.filter((q) => q.section === question.section);
  const last = inSection[inSection.length - 1];
  const order = orderBetween(last ? last.order : null, null) ?? renumberFallbackOrder(questions);
  const placed = { ...question, order };
  return { questions: canonicalize([...questions, placed]), question: placed };
}

const renumberFallbackOrder = (questions) =>
  questions.reduce((max, q) => Math.max(max, q.order ?? 0), 0) + 1;

/**
 * Déplace la question d'index `from` juste après celle d'index `to`
 * (`to === -1` ⇒ tout en haut). Les index portent sur le tableau canonique,
 * donc sur ce qui est réellement affiché.
 *
 * La question adopte la section de l'endroit où elle atterrit : sans ça, le
 * regroupement par section la ramènerait aussitôt à sa place d'origine — le
 * symptôme du « drag qui ne fait rien ».
 *
 * Retourne { questions, moved, renumbered } ; `renumbered` signale que tous
 * les `order` ont changé et doivent être réécrits.
 */
export function moveQuestion(questions, from, to) {
  if (from === null || to === null || from === to) return null;

  const moved = questions[from];
  if (!moved) return null;

  const rest = questions.filter((_, i) => i !== from);
  // Index d'insertion dans `rest` : juste après l'élément d'origine `to`.
  const at = to < 0 ? 0 : (to > from ? to - 1 : to) + 1;

  // Déposer une question juste après sa voisine du dessus la laisse où elle
  // est : rien à écrire.
  if (at === from) return null;

  const prev = rest[at - 1];
  const next = rest[at];

  const section = prev?.section ?? next?.section ?? moved.section;
  const lo = prev && prev.section === section ? prev.order : null;
  const hi = next && next.section === section ? next.order : null;

  const order = orderBetween(lo, hi);
  if (order === null) {
    // Écart épuisé : on renumérote tout et on réécrit le référentiel.
    const spread = renumber([...rest, { ...moved, section, order: (lo + hi) / 2 }]);
    return { questions: spread, moved: null, renumbered: true };
  }

  const placed = { ...moved, section, order };
  return { questions: canonicalize([...rest, placed]), moved: placed, renumbered: false };
}
