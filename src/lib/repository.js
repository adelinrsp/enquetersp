/**
 * Couche d'accès Firestore. Toutes les requêtes de l'application passent par
 * ici — aucun composant ne manipule directement le SDK.
 *
 * Collections :
 *   users         { email, name, role, commercialId }  — clé : uid Firebase
 *   admins        { uid, email }                       — clé : email
 *   commerciaux   { name, email, active, uid }         — clé : id commercial
 *   questions     { ...question, order, createdBy, hiddenBy } — clé : id question
 *   responses     { commercialId, commercialName, source, answers, raw, createdAt }
 *   meta/analytics agrégats de repli
 */
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase.js';
import { guardedRead } from './readGuard.js';

/** Firestore limite un batch à 500 opérations — on garde une marge. */
const BATCH_SIZE = 400;

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function adminHasAccount(email) {
  const snap = await getDoc(doc(db, 'admins', email));
  return snap.exists() && !!snap.data().uid;
}

/**
 * Retrouve la fiche commercial correspondant à un email, ou null.
 *
 * Lit toute la collection (4 documents) plutôt qu'un `where('email','==')` :
 * la comparaison doit rester insensible à la casse, ce qu'une requête
 * Firestore ne sait pas faire. Le coût est négligeable, la lecture est
 * dédupliquée par email via le garde-fou.
 */
export async function findCommercialByEmail(email) {
  const snap = await guardedRead('commerciaux', () => getDocs(collection(db, 'commerciaux')));
  const found = snap.docs.find((d) => (d.data().email || '').toLowerCase() === email);
  return found ? { id: found.id, ...found.data() } : null;
}

export function saveUserProfile(uid, profile) {
  return setDoc(doc(db, 'users', uid), profile, { merge: true });
}

export function linkAdminAccount(email, uid) {
  return setDoc(doc(db, 'admins', email), { uid, email }, { merge: true });
}

export function linkCommercialAccount(commercialId, uid) {
  return setDoc(doc(db, 'commerciaux', commercialId), { uid }, { merge: true });
}

/** Crée une fiche commercial (admins). Le compte se crée à sa 1re connexion. */
export async function createCommercial(id, { name, email }) {
  const ref = doc(db, 'commerciaux', id);
  if ((await getDoc(ref)).exists()) throw new Error(`L'identifiant ${id} existe déjà.`);
  await setDoc(ref, { name, email, active: true });
}

export function setCommercialActive(commercialId, active) {
  return setDoc(doc(db, 'commerciaux', commercialId), { active }, { merge: true });
}

// ── Référentiel de questions ────────────────────────────────────────────────

/** Questions triées selon leur champ `order`. */
export function fetchQuestions() {
  return guardedRead('questions', async () => {
    const snap = await getDocs(collection(db, 'questions'));
    return snap.docs
      .map((d) => ({ ...d.data(), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  });
}

/** Écrit tout le référentiel d'un coup (amorçage et migration, admins). */
export async function seedQuestions(questions) {
  const batch = writeBatch(db);
  questions.forEach(({ id, ...data }) => batch.set(doc(db, 'questions', id), data));
  await batch.commit();
}

export function saveQuestion(question) {
  const { id, ...data } = question;
  return setDoc(doc(db, 'questions', id), data);
}

export function deleteQuestion(id) {
  return deleteDoc(doc(db, 'questions', id));
}

/**
 * Masque/affiche une question pour un seul utilisateur.
 * Le chemin pointé ne touche que la clé de cet utilisateur dans `hiddenBy` :
 * c'est ce que firestore.rules vérifie pour autoriser un commercial à écrire.
 */
export function setQuestionHidden(questionId, userId, hidden) {
  return updateDoc(doc(db, 'questions', questionId), { [`hiddenBy.${userId}`]: hidden });
}

/** Réécrit le champ `order` de toutes les questions (admins uniquement). */
export async function saveQuestionOrder(questions) {
  const batch = writeBatch(db);
  questions.forEach((q, order) => batch.update(doc(db, 'questions', q.id), { order }));
  await batch.commit();
}

// ── Réponses ────────────────────────────────────────────────────────────────

/**
 * Réponses déjà enregistrées, au format « raw ».
 *
 * `commercialId` doit être fourni pour un non-admin : firestore.rules
 * n'autorise la lecture que des réponses du commercial connecté, et une
 * requête non contrainte est donc refusée en bloc.
 */
export function fetchResponses(commercialId = null) {
  return guardedRead(`responses:${commercialId ?? 'all'}`, async () => {
    const ref = collection(db, 'responses');
    const q = commercialId ? query(ref, where('commercialId', '==', commercialId)) : ref;
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data()).filter((d) => d.raw).map((d) => d.raw);
  });
}

/** Liste des commerciaux enrichie du nombre de réponses de chacun. */
export async function fetchCommerciaux(responses = []) {
  const snap = await guardedRead('commerciaux', () => getDocs(collection(db, 'commerciaux')));
  if (snap.empty) return null;

  const counts = {};
  responses.forEach((r) => {
    if (r.commercialId) counts[r.commercialId] = (counts[r.commercialId] || 0) + 1;
  });

  return snap.docs
    .map((d) => {
      const c = d.data();
      return {
        id: d.id,
        name: c.name,
        email: c.email,
        active: c.active !== false,
        responses: counts[d.id] || 0,
        completion: c.completion || 100,
        uid: c.uid || null,
      };
    })
    .sort((a, b) => b.responses - a.responses);
}

export function addResponse({ answers, raw, user }) {
  return addDoc(collection(db, 'responses'), {
    commercialId: user?.id || null,
    commercialName: user?.name || null,
    source: 'app',
    answers,
    raw,
    createdAt: serverTimestamp(),
  });
}

/** Import de l'export historique (real_responses.json) par lots. */
export async function importHistoricalResponses(rows) {
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    rows.slice(i, i + BATCH_SIZE).forEach((row) => {
      batch.set(doc(collection(db, 'responses')), { raw: row, importedAt: serverTimestamp() });
    });
    await batch.commit();
  }
}

/** Amorce la base avec les commerciaux, les questions et les agrégats de repli. */
export async function seedDemoData({ commerciaux, questions, analytics }) {
  const batch = writeBatch(db);
  commerciaux.forEach((c) =>
    batch.set(
      doc(db, 'commerciaux', c.id),
      { name: c.name, email: c.email, active: c.active !== false },
      { merge: true }
    )
  );
  questions.forEach(({ id, ...data }) => batch.set(doc(db, 'questions', id), data));
  batch.set(doc(db, 'meta', 'analytics'), analytics);
  await batch.commit();
}
