/**
 * Réponses en base + liste des commerciaux, avec les actions d'écriture
 * associées (enregistrement d'une réponse, import de l'historique, seed).
 */
import { useCallback, useEffect, useState } from 'react';
import * as repo from '../lib/repository.js';
import { answersToRaw } from '../lib/responseMapper.js';
import { DEFAULT_COMMERCIAUX, FALLBACK_ANALYTICS } from '../data/seed.js';

export function useResponses(user) {
  const [responses, setResponses] = useState([]);
  const [commerciaux, setCommerciaux] = useState(() => DEFAULT_COMMERCIAUX.map((c) => ({ ...c })));
  const [importing, setImporting] = useState(false);
  const [seedState, setSeedState] = useState('idle'); // 'idle' | 'seeding' | 'seeded'
  const [saveState, setSaveState] = useState(''); // '' | 'saving' | 'saved' | 'error'

  // ATTENTION — les dépendances de cet effet doivent rester des PRIMITIVES.
  // Avec `user` (un objet), un appelant qui recrée l'objet à chaque rendu
  // relance l'effet en boucle, et chaque tour lit toute la collection
  // `responses` : c'est le quota Firestore de la journée en quelques secondes.
  const userId = user?.id ?? null;
  const userRole = user?.role ?? null;

  useEffect(() => {
    // Rien à charger tant que personne n'est connecté : firestore.rules refuse
    // la lecture des réponses aux visiteurs anonymes.
    if (!userId) {
      setResponses([]);
      return undefined;
    }
    let cancelled = false;
    (async () => {
      try {
        const rows = await repo.fetchResponses(userRole === 'admin' ? null : userId);
        if (cancelled) return;
        if (rows.length) setResponses(rows);
        const list = await repo.fetchCommerciaux(rows);
        if (!cancelled && list) setCommerciaux(list);
      } catch (err) {
        console.error('Erreur chargement réponses', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, userRole]);

  const saveResponse = useCallback(async (answers, user) => {
    setSaveState('saving');
    const raw = answersToRaw(answers, user);
    try {
      await repo.addResponse({ answers, raw, user });
      setResponses((prev) => [...prev, raw]);
      setSaveState('saved');
    } catch (err) {
      console.error('Erreur sauvegarde réponse', err);
      setSaveState('error');
    }
  }, []);

  const resetSaveState = useCallback(() => setSaveState(''), []);

  /** Import unique de l'export historique — inhibé dès qu'il y a des données. */
  const importHistorical = useCallback(async () => {
    if (importing) return;
    setImporting(true);
    try {
      const res = await fetch('/real_responses.json');
      const rows = await res.json();
      await repo.importHistoricalResponses(rows);
      setResponses(rows);
    } catch (err) {
      console.error('Erreur import réponses réelles', err);
    } finally {
      setImporting(false);
    }
  }, [importing]);

  const seed = useCallback(
    async (questions) => {
      if (seedState !== 'idle') return;
      setSeedState('seeding');
      try {
        await repo.seedDemoData({ commerciaux, questions, analytics: FALLBACK_ANALYTICS });
        setSeedState('seeded');
      } catch (err) {
        console.error('Erreur import données de démo', err);
        setSeedState('idle');
      }
    },
    [commerciaux, seedState]
  );

  const toggleCommercialActive = useCallback(async (id) => {
    let next;
    setCommerciaux((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        next = !c.active;
        return { ...c, active: next };
      })
    );
    try {
      await repo.setCommercialActive(id, next);
    } catch (err) {
      console.error('Erreur maj commercial', err);
      // Rollback optimiste : on remet la valeur précédente.
      setCommerciaux((prev) => prev.map((c) => (c.id === id ? { ...c, active: !next } : c)));
    }
  }, []);

  /** Ajoute un commercial ; renvoie un message d'erreur ou null. */
  const addCommercial = useCallback(
    async ({ name, email }) => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) return 'Nom et email valides requis.';
      if (commerciaux.some((c) => (c.email || '').toLowerCase() === cleanEmail)) return 'Cet email est déjà enregistré.';
      const max = commerciaux.reduce((m, c) => {
        const n = parseInt(String(c.id).replace(/^c/, ''), 10);
        return Number.isFinite(n) && n > m ? n : m;
      }, 0);
      const id = `c${max + 1}`;
      try {
        await repo.createCommercial(id, { name: cleanName, email: cleanEmail });
        setCommerciaux((prev) => [
          ...prev,
          { id, name: cleanName, email: cleanEmail, active: true, responses: 0, completion: 100, uid: null },
        ]);
        return null;
      } catch (err) {
        console.error('Erreur ajout commercial', err);
        return err.message || "Impossible d'ajouter le commercial.";
      }
    },
    [commerciaux]
  );

  return {
    responses,
    commerciaux,
    hasData: responses.length > 0,
    importing,
    seedState,
    saveState,
    saveResponse,
    resetSaveState,
    importHistorical,
    seed,
    toggleCommercialActive,
    addCommercial,
  };
}
