/** Écran de connexion : email → mot de passe, ou création au premier accès. */
import { C, GRADIENT } from '../theme.js';

const LABELS = {
  title: { create: 'Créer votre mot de passe', default: 'Connexion' },
  subtitle: {
    email: 'Accédez à votre espace commercial',
    create: 'Dernière étape avant votre premier accès',
    password: 'Ravi de vous revoir',
  },
  button: { email: 'Continuer →', create: 'Créer mon compte →', password: 'Se connecter →' },
};

const inputStyle = {
  padding: '12px 16px',
  borderRadius: 10,
  border: `2px solid ${C.border}`,
  fontSize: 14,
  color: C.navyInk,
  outline: 'none',
  width: '100%',
};

const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 7 };
const labelStyle = { fontSize: 13, fontWeight: 600, color: C.text };

export function LoginView({ step, form, error, busy, setField, backToEmailStep, submit }) {
  const afterEmail = step === 'password' || step === 'create';
  const onKeyDown = (ev) => {
    if (ev.key === 'Enter') submit();
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: GRADIENT.login,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: 'fadeIn .5s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -120,
          right: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'rgba(255,190,0,.06)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -80,
          left: -80,
          width: 280,
          height: 280,
          borderRadius: '50%',
          background: 'rgba(255,190,0,.04)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          background: C.white,
          borderRadius: 24,
          padding: 48,
          width: 420,
          boxShadow: '0 32px 80px rgba(0,0,0,.3)',
          animation: 'fadeSlideIn .5s ease .1s both',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 36 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: GRADIENT.brand,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.navy} strokeWidth={2} strokeLinecap="round">
              <circle cx={12} cy={12} r={5} fill={C.navy} stroke="none" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, color: C.navy, letterSpacing: '-.02em' }}>
              Rhône Solaire Pro
            </div>
            <div style={{ fontSize: 12, color: C.muted, fontWeight: 500, marginTop: 2 }}>Espace commercial</div>
          </div>
        </div>

        <h1 style={{ fontSize: 26, fontWeight: 800, color: C.navy, margin: '0 0 6px', letterSpacing: '-.02em' }}>
          {step === 'create' ? LABELS.title.create : LABELS.title.default}
        </h1>
        <p style={{ fontSize: 14, color: C.muted, margin: '0 0 32px' }}>{LABELS.subtitle[step]}</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
          {step === 'email' && (
            <div style={fieldStyle}>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(ev) => setField('email', ev.target.value)}
                onKeyDown={onKeyDown}
                placeholder="pierre@rhone-solaire.fr"
                autoFocus
                style={inputStyle}
              />
            </div>
          )}

          {afterEmail && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: C.bg,
                borderRadius: 10,
                padding: '10px 14px',
              }}
            >
              <span style={{ fontSize: 13.5, fontWeight: 600, color: C.navy }}>{form.email}</span>
              <span
                onClick={backToEmailStep}
                style={{
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: C.orangeDark,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Modifier
              </span>
            </div>
          )}

          {step === 'create' && (
            <div
              style={{
                background: C.amberBg,
                border: `1.5px solid ${C.amberBorder}`,
                borderRadius: 8,
                fontSize: 13,
                color: C.amberText,
                padding: '10px 14px',
              }}
            >
              Première connexion — choisissez votre mot de passe.
            </div>
          )}

          {afterEmail && (
            <div style={fieldStyle}>
              <label style={labelStyle}>
                {step === 'create' ? 'Nouveau mot de passe' : 'Mot de passe'}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(ev) => setField('password', ev.target.value)}
                onKeyDown={onKeyDown}
                placeholder="••••••••"
                autoFocus
                style={inputStyle}
              />
            </div>
          )}

          {step === 'create' && (
            <div style={fieldStyle}>
              <label style={labelStyle}>Confirmer le mot de passe</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(ev) => setField('confirmPassword', ev.target.value)}
                onKeyDown={onKeyDown}
                placeholder="••••••••"
                style={inputStyle}
              />
            </div>
          )}
        </div>

        {error && (
          <div
            style={{
              background: C.redBg,
              border: `1.5px solid ${C.redBorder}`,
              borderRadius: 8,
              padding: '10px 14px',
              fontSize: 13,
              color: C.red,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        <button
          onClick={submit}
          disabled={busy}
          style={{
            width: '100%',
            padding: 14,
            borderRadius: 12,
            background: GRADIENT.brand,
            border: 'none',
            fontSize: 15,
            fontWeight: 700,
            color: C.navy,
            cursor: busy ? 'default' : 'pointer',
            boxShadow: '0 4px 14px rgba(255,190,0,.35)',
          }}
        >
          {busy ? 'Vérification…' : LABELS.button[step]}
        </button>
      </div>
    </div>
  );
}
