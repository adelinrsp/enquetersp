/**
 * Garde-fou sur les lectures Firestore.
 *
 * Contexte : une lecture de collection coûte un « document read » par document
 * renvoyé. Sur le plan gratuit (50 000 lectures/jour), une boucle de rendu qui
 * relance un `getDocs` sur `responses` épuise le quota de la journée en
 * quelques secondes — c'est arrivé, d'où ce module.
 *
 * Deux protections :
 *  1. déduplication — deux appels identiques simultanés partagent une requête
 *  2. coupe-circuit — au-delà de MAX_QUERIES requêtes par minute, on refuse au
 *     lieu d'interroger la base
 *
 * Un chargement de page normal fait 3 requêtes. Le seuil est donc très large
 * pour l'usage réel, et très bas pour une boucle.
 */

const WINDOW_MS = 60_000;
const MAX_QUERIES = 30;

let timestamps = [];
const inFlight = new Map();

export class ReadBudgetExceeded extends Error {
  constructor(key) {
    super(
      `Coupe-circuit Firestore : plus de ${MAX_QUERIES} requêtes en une minute ` +
        `(dernière : « ${key} »). Lecture refusée pour préserver le quota. ` +
        `Cause probable : une boucle de rendu — vérifiez les dépendances des useEffect.`
    );
    this.name = 'ReadBudgetExceeded';
  }
}

/**
 * Exécute `run` sous protection. `key` identifie la requête pour la
 * déduplication : deux appels concurrents de même clé n'en déclenchent qu'une.
 */
export function guardedRead(key, run) {
  const pending = inFlight.get(key);
  if (pending) return pending;

  const now = Date.now();
  timestamps = timestamps.filter((t) => now - t < WINDOW_MS);
  if (timestamps.length >= MAX_QUERIES) {
    return Promise.reject(new ReadBudgetExceeded(key));
  }
  timestamps.push(now);

  const promise = run().finally(() => inFlight.delete(key));
  inFlight.set(key, promise);
  return promise;
}

/** Remet le compteur à zéro (tests, ou reprise volontaire après blocage). */
export function resetReadBudget() {
  timestamps = [];
  inFlight.clear();
}
