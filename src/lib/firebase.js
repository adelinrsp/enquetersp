/**
 * Point d'entrée unique vers Firebase (SDK modulaire v10).
 *
 * L'ancienne version chargeait trois scripts `-compat` depuis gstatic à
 * l'exécution, avec la config en dur dans le HTML. Ici le SDK est bundlé —
 * plus de course au chargement, donc plus besoin d'attendre
 * `__rspFirebaseReady`.
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * Configuration du projet `questionnaire-rsp`, en repli.
 *
 * Une clé web Firebase n'est pas un secret : elle identifie le projet, elle
 * n'autorise rien. Elle est de toute façon inlinée dans le bundle client et
 * donc lisible par n'importe qui. La sécurité repose entièrement sur
 * `firestore.rules` et sur les domaines autorisés dans Authentication.
 *
 * Ce repli existe parce que Vite inline `import.meta.env` **au moment du
 * build** : une variable oubliée sur la plateforme de déploiement ne produit
 * pas une erreur de build mais une application blanche en production. Le coût
 * d'un tel oubli était sans commune mesure avec le bénéfice.
 */
const DEFAULT_CONFIG = {
  apiKey: 'AIzaSyD9bDKYQcaHU1NmGNuyT3SdtWyx8AkwiS0',
  authDomain: 'questionnaire-rsp.firebaseapp.com',
  projectId: 'questionnaire-rsp',
  storageBucket: 'questionnaire-rsp.firebasestorage.app',
  messagingSenderId: '565525479215',
  appId: '1:565525479215:web:8462c64e472664fd04ebda',
};

/** Les variables d'environnement restent prioritaires (autre projet, recette). */
const fromEnv = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const firebaseConfig = Object.fromEntries(
  Object.entries(DEFAULT_CONFIG).map(([key, value]) => [key, fromEnv[key] || value])
);

const usingDefaults = Object.keys(DEFAULT_CONFIG).filter((k) => !fromEnv[k]);
if (usingDefaults.length) {
  console.warn(
    `[firebase] variables d'environnement absentes (${usingDefaults.join(', ')}) — ` +
      `repli sur la configuration du projet « ${firebaseConfig.projectId} ».`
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
