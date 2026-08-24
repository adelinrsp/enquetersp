/**
 * Référentiel de questions : chargement depuis Firestore, édition, ajout,
 * suppression, masquage par commercial et réordonnancement.
 *
 * Modèle de droits :
 *  - admin      crée, édite, supprime, réordonne (écrit pour tout le monde)
 *  - commercial crée une question (masquée par défaut chez les autres) et
 *               choisit ce qu'il masque pour lui-même
 *
 * Toutes les mutations sont optimistes : l'état local est mis à jour tout de
 * suite, l'écriture Firestore suit, et l'état local est **annulé** si elle
 * échoue — sans quoi une suppression refusée resterait visuellement effective
 * jusqu'au prochain rafraîchissement.
 *
 * `questions` est toujours dans l'ordre canonique (cf. lib/questionOrder.js),
 * celui-là même que suit le formulaire.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { INIT_QUESTIONS, cloneQuestions } from '../data/questions.js';
import * as repo from '../lib/repository.js';
import { slugify } from '../lib/format.js';
import { canonicalize, insertQuestion, moveQuestion, renumber } from '../lib/questionOrder.js';

const newOption = () => ({ id: 'opt' + Date.now(), label: 'Nouvelle option' });

/** Complète les champs de gestion absents d'un document. */
const normalize = (q, index) => ({
  ...q,
  order: typeof q.order === 'number' ? q.order : index,
  createdBy: q.createdBy || 'admin',
  hiddenBy: q.hiddenBy || {},
});

const needsNormalizing = (q) =>
  typeof q.order !== 'number' || !q.createdBy || !q.hiddenBy;

/** Prépare le référentiel initial pour un premier écrit en base. */
const seedShape = () => renumber(cloneQuestions(INIT_QUESTIONS).map(normalize));

/** Édition d'un brouillon de question (partagé par l'éditeur inline et la modale). */
function useDraft(initial = null) {
  const [draft, setDraft] = useState(initial);

  const update = useCallback((field, value) => {
    setDraft((d) => ({ ...d, [field]: value }));
  }, []);

  const addOption = useCallback(() => {
    setDraft((d) => ({ ...d, options: [...(d.options || []), newOption()] }));
  }, []);

  const updateOption = useCallback((index, label) => {
    setDraft((d) => {
      const options = [...(d.options || [])];
      const current = options[index];
      options[index] = { ...current, label, id: current.locked ? current.id : slugify(label) };
      return { ...d, options };
    });
  }, []);

  const removeOption = useCallback((index) => {
    setDraft((d) => ({ ...d, options: (d.options || []).filter((_, i) => i !== index) }));
  }, []);

  return { draft, setDraft, update, addOption, updateOption, removeOption };
}

export function useQuestionnaire(user, commerciaux) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState(''); // '' | 'saving' | 'saved' | 'error'
  const [editingId, setEditingId] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);

  const editor = useDraft(null);
  const adder = useDraft(null);

  const isAdmin = user?.role === 'admin';
  const uid = user?.id;

  // ── Chargement ────────────────────────────────────────────────────────────
  // ATTENTION — dépendances primitives uniquement (cf. useResponses.js) :
  // un objet recréé à chaque rendu relancerait l'effet en boucle et viderait
  // le quota de lectures Firestore.
  useEffect(() => {
    if (!uid) {
      setQuestions([]);
      setLoading(true);
      return undefined;
    }
    let cancelled = false;
    (async () => {
      try {
        const stored = await repo.fetchQuestions();

        // Première utilisation : seul un admin a le droit d'amorcer la base.
        // Un commercial travaille sur le référentiel local en attendant.
        if (!stored.length) {
          const seeded = seedShape();
          if (isAdmin) await repo.seedQuestions(seeded);
          if (!cancelled) setQuestions(seeded);
          return;
        }

        // Migration des documents antérieurs à l'ajout de order/createdBy/
        // hiddenBy — sans hiddenBy en base, un commercial ne pourrait pas
        // régler sa visibilité (cf. firestore.rules).
        const rows = canonicalize(stored.map(normalize));
        if (isAdmin && stored.some(needsNormalizing)) {
          await repo.seedQuestions(rows);
        }
        if (!cancelled) setQuestions(rows);
      } catch (err) {
        console.error('Erreur chargement questions', err);
        if (!cancelled) setQuestions(seedShape());
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [uid, isAdmin]);

  /**
   * Enveloppe une écriture Firestore et expose son état au builder.
   * `rollback` remet l'état local tel qu'il était si l'écriture échoue.
   */
  const persist = useCallback(async (write, rollback) => {
    setSaveState('saving');
    try {
      await write();
      setSaveState('saved');
      setTimeout(() => setSaveState((s) => (s === 'saved' ? '' : s)), 2500);
    } catch (err) {
      console.error('Erreur enregistrement question', err);
      if (rollback) rollback();
      setSaveState('error');
    }
  }, []);

  /** Rollback prêt à l'emploi : restaure le référentiel dans son état actuel. */
  const snapshot = useCallback(() => {
    const before = questions;
    return () => setQuestions(before);
  }, [questions]);

  // ── Édition (admin) ───────────────────────────────────────────────────────
  const startEdit = useCallback(
    (id) => {
      const q = questions.find((x) => x.id === id);
      if (!q) return;
      setEditingId(id);
      editor.setDraft({ ...q, options: (q.options || []).map((op) => ({ ...op })) });
    },
    [questions, editor]
  );

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    editor.setDraft(null);
  }, [editor]);

  const saveEdit = useCallback(() => {
    const draft = editor.draft;
    if (!draft) return;
    const updated = { ...draft };
    const rollback = snapshot();
    // canonicalize : si la section a changé dans l'éditeur, la question doit
    // rejoindre son nouveau groupe — et le formulaire suivre.
    setQuestions((qs) => canonicalize(qs.map((q) => (q.id === updated.id ? updated : q))));
    cancelEdit();
    persist(() => repo.saveQuestion(updated), rollback);
  }, [editor.draft, cancelEdit, persist, snapshot]);

  /** Suppression : vaut pour tous les commerciaux, quel que soit l'auteur. */
  const deleteQuestion = useCallback(
    (id) => {
      const rollback = snapshot();
      setQuestions((qs) => qs.filter((q) => q.id !== id));
      if (editingId === id) cancelEdit();
      persist(() => repo.deleteQuestion(id), rollback);
    },
    [editingId, cancelEdit, persist, snapshot]
  );

  // ── Ajout ─────────────────────────────────────────────────────────────────
  const openAddModal = useCallback(() => {
    adder.setDraft({ type: 'text', label: '', section: 'Profil', required: true, options: [], placeholder: '' });
    setShowAddModal(true);
  }, [adder]);

  const closeAddModal = useCallback(() => setShowAddModal(false), []);

  const confirmAdd = useCallback(() => {
    const draft = adder.draft;
    if (!draft?.label.trim()) return;

    // Une question créée par un commercial arrive masquée chez les autres :
    // chacun décide ensuite de l'ajouter ou non à son questionnaire.
    // Une question créée par un admin est visible par tous d'emblée.
    const hiddenBy = {};
    if (!isAdmin) {
      commerciaux.forEach((c) => {
        if (c.id !== uid) hiddenBy[c.id] = true;
      });
    }

    // insertQuestion place la question en fin de SA section (et non en fin de
    // tableau) : les sections restent contiguës, donc builder et formulaire
    // restent d'accord sur l'ordre.
    const { questions: next, question } = insertQuestion(questions, {
      ...draft,
      id: 'q' + Date.now(),
      options: (draft.options || []).map((op) => ({ ...op })),
      createdBy: isAdmin ? 'admin' : uid,
      hiddenBy,
    });

    const rollback = snapshot();
    setQuestions(next);
    setShowAddModal(false);
    persist(() => repo.saveQuestion(question), rollback);
  }, [adder.draft, isAdmin, uid, commerciaux, questions, persist, snapshot]);

  // ── Visibilité par commercial ─────────────────────────────────────────────
  const toggleHidden = useCallback(
    (id) => {
      if (!uid) return;
      const current = questions.find((q) => q.id === id);
      const hidden = !current?.hiddenBy?.[uid];
      const rollback = snapshot();
      setQuestions((qs) =>
        qs.map((q) => (q.id === id ? { ...q, hiddenBy: { ...(q.hiddenBy || {}), [uid]: hidden } } : q))
      );
      persist(() => repo.setQuestionHidden(id, uid, hidden), rollback);
    },
    [uid, questions, persist, snapshot]
  );

  // ── Ordre (admin) ─────────────────────────────────────────────────────────
  // `from` et `to` sont des index dans le tableau canonique, c'est-à-dire dans
  // ce qui est réellement affiché. `to === -1` signifie « tout en haut ».
  const reorder = useCallback(
    (from, to) => {
      const result = moveQuestion(questions, from, to);
      if (!result) return;

      const rollback = snapshot();
      setQuestions(result.questions);

      // Cas courant : une seule question a bougé, une seule écriture.
      // Cas rare (écart fractionnaire épuisé) : renumérotation complète.
      persist(
        () =>
          result.renumbered
            ? repo.saveQuestionOrder(result.questions)
            : repo.saveQuestion(result.moved),
        rollback
      );
    },
    [questions, persist, snapshot]
  );

  const toggleSection = useCallback((section) => {
    setOpenSections((s) => ({ ...s, [section]: s[section] === false }));
  }, []);

  /** Questions regroupées par section, en conservant l'index global. */
  const sections = useMemo(() => {
    const order = [];
    const map = {};
    questions.forEach((q, index) => {
      if (!map[q.section]) {
        map[q.section] = [];
        order.push(q.section);
      }
      map[q.section].push({ q, index });
    });
    return order.map((name) => ({ name, items: map[name] }));
  }, [questions]);

  return {
    questions,
    sections,
    loading,
    saveState,
    editingId,
    editor,
    adder,
    openSections,
    showAddModal,
    startEdit,
    cancelEdit,
    saveEdit,
    deleteQuestion,
    openAddModal,
    closeAddModal,
    confirmAdd,
    toggleSection,
    toggleHidden,
    reorder,
  };
}
