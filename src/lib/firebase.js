/**
 * Point d'entrée unique vers Firebase (SDK modulaire v10).
 *
 * L'ancienne version chargeait trois scripts `-compat` depuis gstatic à
 * l'exécution, avec la config en dur dans le HTML. Ici la config vient des
 * variables d'environnement Vite et le SDK est bundlé — plus de course au
 * chargement, donc plus besoin d'attendre `__rspFirebaseReady`.
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const missing = Object.entries(firebaseConfig)
  .filter(([, v]) => !v)
  .map(([k]) => k);

if (missing.length) {
  console.error(
    `[firebase] configuration incomplète (${missing.join(', ')}). ` +
      'Copiez .env.example vers .env.local et renseignez les variables VITE_FIREBASE_*.'
  );
}

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/** Messages d'erreur d'authentification lisibles côté commercial. */
export function authErrorMessage(err) {
  const code = (err && err.code) || '';
  if (code === 'auth/unauthorized-domain')
    return (
      `Ce domaine (${location.hostname}) n'est pas autorisé dans Firebase Authentication. ` +
      'Ajoutez-le dans Console Firebase → Authentication → Settings → Authorized domains.'
    );
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/user-not-found')
    return 'Email ou mot de passe incorrect.';
  if (code === 'auth/too-many-requests') return 'Trop de tentatives. Réessayez dans quelques minutes.';
  if (code === 'auth/network-request-failed')
    return 'Connexion à Firebase impossible (réseau bloqué sur ce domaine).';
  if (code === 'auth/operation-not-allowed')
    return "La connexion par email/mot de passe n'est pas activée sur le projet Firebase.";
  return (err && err.message ? err.message : 'Erreur de connexion.') + (code ? ` [${code}]` : '');
}
