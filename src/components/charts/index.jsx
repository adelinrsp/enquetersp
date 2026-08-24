/**
 * Primitives de visualisation du tableau de bord.
 * Toutes prennent `entries` : un tableau de paires [libellé, valeur].
 */
import { C, GRADIENT, PALETTE } from '../../theme.js';

const sum = (entries) => entries.reduce((s, [, v]) => s + v, 0) || 1;
const sortDesc = (entries) => [...entries].sort((a, b) => b[1] - a[1]);
const pct = (v, total) => Math.round((v / total) * 100);

/** Placeholder affiché quand un filtre ne renvoie aucune donnée. */
export function EmptyState() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 96,
        textAlign: 'center',
        fontSize: 12.5,
        color: C.muted,
        lineHeight: 1.5,
        padding: '0 10px',
      }}
    >
      Aucune donnée sur ce périmètre.
    </div>
  );
}

/** Rend `children` seulement si `entries` est non vide. */
export function WithData({ entries, children }) {
  if (!entries || !entries.length) return <EmptyState />;
  return children;
}

export function BarRows({ entries, total: totalProp, max: maxProp }) {
  if (!entries || !entries.length) return <EmptyState />;
  const max = maxProp || Math.max(...entries.map(([, v]) => v));
  const total = totalProp || sum(entries);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {entries.map(([label, v]) => (
        <div key={label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 12, color: C.text, fontWeight: 500 }}>{label}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>
              {v}&nbsp;·{' '}
              <span style={{ color: C.muted, fontWeight: 600 }}>{pct(v, total)}%</span>
            </span>
          </div>
          <div style={{ height: 7, background: C.bg, borderRadius: 4, overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${(v / max) * 100}%`,
                background: GRADIENT.brandH,
                borderRadius: 4,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Nuage de pastilles dont la taille reflète le poids relatif. */
export function ChipCloud({ entries, total: totalProp }) {
  if (!entries || !entries.length) return <EmptyState />;
  const sorted = sortDesc(entries);
  const total = totalProp || sum(sorted);
  const max = sorted[0][1] || 1;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      {sorted.map(([label, v], i) => {
        const ratio = v / max;
        const color = PALETTE[i % PALETTE.length];
        return (
          <div
            key={label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              padding: `${6 + ratio * 4}px ${14 + ratio * 6}px`,
              borderRadius: 999,
              background: color + '1A',
              border: `1.5px solid ${color}55`,
            }}
          >
            <span style={{ fontSize: 12 + ratio * 10, fontWeight: 700, color: C.navy }}>{label}</span>
            <span style={{ fontSize: 11, fontWeight: 800, color }}>{pct(v, total)}%</span>
          </div>
        );
      })}
    </div>
  );
}

const MEDALS = [C.orange, C.muted, C.orangeDark];

export function RankedList({ entries, total: totalProp }) {
  if (!entries || !entries.length) return <EmptyState />;
  const sorted = sortDesc(entries);
  const total = totalProp || sum(sorted);
  const max = sorted[0][1] || 1;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {sorted.map(([label, v], i) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: i < 3 ? MEDALS[i] : C.border,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 800,
              color: i < 3 ? C.navy : C.textMuted,
              flexShrink: 0,
            }}
          >
            {i + 1}
          </div>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              fontSize: 12.5,
              fontWeight: 600,
              color: C.text,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </div>
          <div
            style={{ width: 70, height: 6, background: C.bg, borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}
          >
            <div
              style={{
                height: '100%',
                width: `${(v / max) * 100}%`,
                background: i < 3 ? MEDALS[i] : C.mutedLight,
                borderRadius: 3,
              }}
            />
          </div>
          <span
            style={{ fontSize: 12, fontWeight: 800, color: C.navy, width: 36, textAlign: 'right', flexShrink: 0 }}
          >
            {pct(v, total)}%
          </span>
        </div>
      ))}
    </div>
  );
}

/** Met en avant la modalité dominante, avec les suivantes en rappel. */
export function LeaderStat({ entries, total: totalProp }) {
  if (!entries || !entries.length) return <EmptyState />;
  const sorted = sortDesc(entries);
  const total = totalProp || sum(sorted);
  const [topLabel, topV] = sorted[0];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '16px 18px',
          borderRadius: 12,
          background: GRADIENT.brand,
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 800, color: C.navy, letterSpacing: '-.02em' }}>
          {pct(topV, total)}%
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.navy, lineHeight: 1.3 }}>{topLabel}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {sorted.slice(1, 4).map(([label, v]) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: C.text }}>{label}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.muted }}>{pct(v, total)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PieChart({ entries }) {
  if (!entries || !entries.length) return <EmptyState />;
  const total = sum(entries);
  let acc = 0;
  const stops = entries
    .map(([, v], i) => {
      const start = (acc / total) * 360;
      acc += v;
      return `${PALETTE[i % PALETTE.length]} ${start}deg ${(acc / total) * 360}deg`;
    })
    .join(', ');

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: `conic-gradient(${stops})`,
          flexShrink: 0,
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 22,
            borderRadius: '50%',
            background: C.white,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 800, color: C.navy }}>{total}</div>
          <div style={{ fontSize: 9, color: C.muted }}>réponses</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1, minWidth: 0 }}>
        {entries.map(([label, v], i) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: 3,
                background: PALETTE[i % PALETTE.length],
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: 12,
                color: C.text,
                flex: 1,
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.navy, flexShrink: 0 }}>
              {pct(v, total)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Carte blanche titrée, conteneur standard d'un graphique. */
export function Card({ title, children }) {
  return (
    <div style={{ background: C.white, borderRadius: 14, padding: 22, border: `1.5px solid ${C.border}` }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: C.navy, marginBottom: 18 }}>{title}</div>
      {children}
    </div>
  );
}
