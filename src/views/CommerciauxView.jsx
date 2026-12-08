/** Gestion des comptes commerciaux (administrateurs). */
import { useState } from 'react';
import { C, GRADIENT } from '../theme.js';
import { initialsOf } from '../lib/format.js';

function Stat({ value, label }) {
  return (
    <div style={{ textAlign: 'center', minWidth: 70 }}>
      <div style={{ fontSize: 16, fontWeight: 800, color: C.navy }}>{value}</div>
      <div style={{ fontSize: 10, color: C.muted }}>{label}</div>
    </div>
  );
}

const inputStyle = {
  flex: 1,
  minWidth: 160,
  padding: '10px 12px',
  borderRadius: 10,
  border: `1.5px solid ${C.border}`,
  fontSize: 13,
  outline: 'none',
};

function AddCommercialForm({ onAdd }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { ok, text }

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg(null);
    const err = await onAdd({ name, email });
    setBusy(false);
    if (err) setMsg({ ok: false, text: err });
    else {
      setMsg({ ok: true, text: `${name.trim()} ajouté — il pourra créer son mot de passe à sa première connexion.` });
      setName('');
      setEmail('');
    }
  };

  return (
    <form
      onSubmit={submit}
      style={{
        background: C.white,
        borderRadius: 12,
        padding: '16px 20px',
        border: `1.5px solid ${C.border}`,
        marginBottom: 16,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 700, color: C.navy, marginBottom: 10 }}>Ajouter un commercial</div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input style={inputStyle} placeholder="Prénom Nom" value={name} onChange={(e) => setName(e.target.value)} />
        <input
          style={inputStyle}
          type="email"
          placeholder="email@rhonesolairepro.fr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy}
          style={{
            padding: '10px 18px',
            borderRadius: 10,
            border: 'none',
            background: C.navy,
            color: '#fff',
            fontSize: 12,
            fontWeight: 700,
            cursor: busy ? 'default' : 'pointer',
          }}
        >
          {busy ? 'Ajout…' : 'Ajouter'}
        </button>
      </div>
      {msg && (
        <div style={{ marginTop: 8, fontSize: 12, color: msg.ok ? C.green : C.red }}>{msg.text}</div>
      )}
    </form>
  );
}

export function CommerciauxView({ commerciaux, seedState, onSeed, onToggleActive, onAdd }) {
  const seedLabel =
    seedState === 'seeded'
      ? '✓ Données importées'
      : seedState === 'seeding'
        ? 'Import en cours…'
        : 'Importer les données de démo';

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: C.navy, margin: '0 0 4px', letterSpacing: '-.02em' }}>
            Commerciaux
          </h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>
            {commerciaux.length} comptes · {commerciaux.filter((c) => c.active).length} actifs
          </p>
        </div>
        <button
          onClick={onSeed}
          disabled={seedState !== 'idle'}
          style={{
            padding: '10px 18px',
            borderRadius: 10,
            border: `1.5px solid ${C.border}`,
            background: seedState === 'seeded' ? C.greenBg : C.white,
            color: seedState === 'seeded' ? C.green : C.text,
            fontSize: 12,
            fontWeight: 700,
            cursor: seedState === 'idle' ? 'pointer' : 'default',
          }}
        >
          {seedLabel}
        </button>
      </div>

      {onAdd && <AddCommercialForm onAdd={onAdd} />}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {commerciaux.map((c) => (
          <div
            key={c.id}
            style={{
              background: C.white,
              borderRadius: 12,
              padding: '16px 20px',
              border: `1.5px solid ${C.border}`,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: GRADIENT.brand,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 800,
                color: C.navy,
                flexShrink: 0,
              }}
            >
              {initialsOf(c.name)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>{c.name}</div>
              <div style={{ fontSize: 12, color: C.muted }}>{c.email}</div>
            </div>
            <Stat value={c.responses} label="réponses" />
            <Stat value={`${c.completion}%`} label="complétion" />
            <button
              onClick={() => onToggleActive(c.id)}
              style={{
                padding: '8px 16px',
                borderRadius: 20,
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 700,
                background: c.active ? C.greenBg : C.redBg,
                color: c.active ? C.green : C.red,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: c.active ? C.greenBright : '#EF4444',
                  flexShrink: 0,
                }}
              />
              {c.active ? 'Actif' : 'Désactivé'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
