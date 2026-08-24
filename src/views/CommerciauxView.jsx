/** Gestion des comptes commerciaux (administrateurs). */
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

export function CommerciauxView({ commerciaux, seedState, onSeed, onToggleActive }) {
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
