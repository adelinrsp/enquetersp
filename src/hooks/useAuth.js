/**
 * Authentification : parcours email → mot de passe (ou création au premier
 * accès), et restauration de session au chargement.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth, authErrorMessage } from '../lib/firebase.js';
import * as repo from '../lib/repository.js';
import { isAdminEmail } from '../data/seed.js';
import { initialsOf, titleCase } from '../lib/format.js';

const EMPTY_FORM = { email: '', password: '', confirmPassword: '' };

export function useAuth() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [step, setStep] = useState('email'); // 'email' | 'password' | 'create'
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [matchedCommercial, setMatchedCommercial] = useState(null);

  // Restaure la session Firebase et recharge le profil applicatif.
  useEffect(() => {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await repo.getUserProfile(fbUser.uid);
          if (profile) {
            setUser({
              name: profile.name,
              email: profile.email,
              initials: initialsOf(profile.name),
              role: profile.role,
              id: profile.commercialId,
              uid: fbUser.uid,
            });
            setChecking(false);
            return;
          }
        } catch (err) {
          console.error('Erreur chargement profil', err);
        }
      }
      setChecking(false);
    });
  }, []);

  const setField = useCallback((field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
  }, []);

  const backToEmailStep = useCallback(() => {
    setStep('email');
    setForm((f) => ({ ...f, password: '', confirmPassword: '' }));
    setError('');
    setMatchedCommercial(null);
  }, []);

  /** Enregistre le profil et lie le compte Firebase à sa fiche métier. */
  const finalizeLogin = useCallback(
    async (fbUser, email) => {
      const isAdmin = isAdminEmail(email);
      const local = email.split('@')[0];
      const name = isAdmin
        ? titleCase(local)
        : matchedCommercial
          ? matchedCommercial.name
          : local;
      const id = isAdmin ? email.toLowerCase() : matchedCommercial?.id || fbUser.uid;
      const role = isAdmin ? 'admin' : 'commercial';

      await repo.saveUserProfile(fbUser.uid, { email, name, role, commercialId: id });
      if (isAdmin) await repo.linkAdminAccount(email.toLowerCase(), fbUser.uid);
      else if (matchedCommercial) await repo.linkCommercialAccount(matchedCommercial.id, fbUser.uid);

      setUser({ name, email, initials: initialsOf(name), role, id, uid: fbUser.uid });
      setForm(EMPTY_FORM);
      setStep('email');
      setError('');
      setMatchedCommercial(null);
    },
    [matchedCommercial]
  );

  /** Étape 1 : l'email existe-t-il, et a-t-il déjà un mot de passe ? */
  const checkEmail = useCallback(async () => {
    const email = form.email.trim().toLowerCase();
    if (!email) {
      setError('Veuillez saisir votre email.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      if (isAdminEmail(email)) {
        const hasAccount = await repo.adminHasAccount(email);
        setStep(hasAccount ? 'password' : 'create');
        setMatchedCommercial(null);
        return;
      }
      const commercial = await repo.findCommercialByEmail(email);
      if (!commercial) {
        setError("Cet email n'est pas enregistré. Contactez un administrateur.");
        return;
      }
      setMatchedCommercial(commercial);
      setStep(commercial.uid ? 'password' : 'create');
    } catch (err) {
      console.error('Erreur vérification email', err);
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }, [form.email]);

  const submitPassword = useCallback(async () => {
    const email = form.email.trim();
    if (!form.password) {
      setError('Veuillez saisir votre mot de passe.');
      return;
    }
    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, form.password);
      await finalizeLogin(cred.user, email);
    } catch (err) {
      console.error('Erreur connexion', err);
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }, [form.email, form.password, finalizeLogin]);

  const submitCreateAccount = useCallback(async () => {
    const email = form.email.trim();
    if (!form.password || form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, form.password);
      await finalizeLogin(cred.user, email);
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setStep('password');
        setForm((f) => ({ ...f, password: '', confirmPassword: '' }));
        setError('Ce compte existe déjà — connectez-vous avec votre mot de passe.');
      } else {
        console.error('Erreur création compte', err);
        setError(authErrorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  }, [form, finalizeLogin]);

  const submit = useCallback(() => {
    if (busy) return;
    if (step === 'email') return checkEmail();
    if (step === 'password') return submitPassword();
    return submitCreateAccount();
  }, [busy, step, checkEmail, submitPassword, submitCreateAccount]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
  }, []);

  return {
    user,
    checking,
    step,
    form,
    error,
    busy,
    setField,
    backToEmailStep,
    submit,
    logout,
    isAdmin: user?.role === 'admin',
  };
}
