/** Tableau de bord d'analyse (administrateurs). */
import { useMemo, useState } from 'react';
import { C, GRADIENT } from '../theme.js';
import { computeAnalytics, filterResponses } from '../lib/analytics.js';
import { FALLBACK_ANALYTICS } from '../data/seed.js';
import { initialsOf } from '../lib/format.js';
import { Icon } from '../components/Icon.jsx';
import { BarRows, Card, ChipCloud, LeaderStat, PieChart, RankedList } from '../components/charts/index.jsx';

const PERIODS = [
  ['all', 'Toute la période'],
  ['30d', '30 derniers jours'],
  ['3m', '3 derniers mois'],
  ['12m', '12 derniers mois'],
];

const selectStyle = (active) => ({
  padding: '8px 14px',
  borderRadius: 9,
  border: `1.5px solid ${active ? C.orange : C.border}`,
  background: C.white,
  fontSize: 12,
  color: C.text,
  cursor: 'pointer',
});

const grid = (cols) => ({ display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 16 });

function SectionTitle({ children }) {
  return (
    <div
      style={{
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: '.08em',
        textTransform: 'uppercase',
        color: C.muted,
        margin: '28px 0 12px',
      }}
    >
      {children}
    </div>
  );
}

function KpiCard({ icon, value, label }) {
  return (
    <div
      style={{
        background: C.white,
        borderRadius: 14,
        padding: '18px 20px',
        border: `1.5px solid ${C.border}`,
        boxShadow: '0 2px 6px rgba(0,0,0,.04)',
      }}
    >
      <div style={{ marginBottom: 12 }}>
        <Icon name={icon} size={22} color={C.orange} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: C.navy, letterSpacing: '-.02em', marginBottom: 3 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: C.muted, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

/** Classement cliquable des commerciaux — sert aussi de filtre. */
function CommercialRanking({ commerciaux, selectedId, onSelect }) {
  const ranked = [...commerciaux].sort((a, b) => b.completion - a.completion);
  return (
    <div
      style={{
        background: C.white,
        borderRadius: 14,
        padding: 22,
        border: `1.5px solid ${C.border}`,
        marginBottom: 16,
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 700, color: C.navy, marginBottom: 16 }}>
        Classement des commerciaux
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ranked.map((c, i) => {
          const sel = selectedId === c.id;
          return (
            <div
              key={c.id}
              onClick={() => onSelect(sel ? '' : c.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '10px 14px',
                borderRadius: 10,
                cursor: 'pointer',
                background: sel ? C.amberBg : C.bgSoft,
                border: `1.5px solid ${sel ? C.orange : 'transparent'}`,
              }}
            >
              <div
                style={{
                  width: 20,
                  fontSize: 13,
                  fontWeight: 800,
                  color: i === 0 ? C.orange : C.muted,
                  textAlign: 'center',
                  flexShrink: 0,
                }}
              >
                #{i + 1}
              </div>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: GRADIENT.brand,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 800,
                  color: C.navy,
                  flexShrink: 0,
                }}
              >
                {initialsOf(c.name)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{c.name}</div>
                <div style={{ fontSize: 11, color: C.muted }}>
                  {c.responses} réponses{c.active ? '' : ' · désactivé'}
                </div>
              </div>
              <div style={{ width: 120, flexShrink: 0 }}>
                <div style={{ height: 7, background: C.bg, borderRadius: 4, overflow: 'hidden' }}>
                  <div
                    style={{ height: '100%', width: `${c.completion}%`, background: GRADIENT.brandH, borderRadius: 4 }}
                  />
                </div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.navy, width: 38, textAlign: 'right', flexShrink: 0 }}>
                {c.completion}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CommercialDetail({ commercial, questions }) {
  const hiddenQs = questions.filter((q) => q.hiddenBy?.[commercial.id]);
  return (
    <div
      style={{
        background: C.white,
        borderRadius: 14,
        padding: 22,
        border: `1.5px solid ${C.border}`,
        marginBottom: 16,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>Détail — {commercial.name}</div>
          <div style={{ fontSize: 12, color: C.muted }}>{commercial.email}</div>
        </div>
        <div style={{ display: 'flex', gap: 24 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: C.navy }}>{commercial.responses}</div>
            <div style={{ fontSize: 10, color: C.muted }}>réponses</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: C.navy }}>{commercial.completion}%</div>
            <div style={{ fontSize: 10, color: C.muted }}>complétion</div>
          </div>
        </div>
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginBottom: 8 }}>
        {hiddenQs.length
          ? `Questions masquées par ce commercial (${hiddenQs.length})`
          : 'Aucune question masquée par ce commercial'}
      </div>
      {hiddenQs.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {hiddenQs.map((q) => (
            <span
              key={q.id}
              style={{ padding: '4px 10px', borderRadius: 20, background: C.redBg, color: C.red, fontSize: 11, fontWeight: 600 }}
            >
              {q.label.length > 44 ? `${q.label.slice(0, 44)}…` : q.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function DashboardView({ responses, commerciaux, questions, hasData, importing, onImport }) {
  const [selectedCommercial, setSelectedCommercial] = useState('');
  const [period, setPeriod] = useState('all');

  const filtered = useMemo(
    () => (hasData ? filterResponses(responses, selectedCommercial, period) : []),
    [responses, selectedCommercial, period, hasData]
  );

  const isLive = filtered.length > 0;
  // Sans données en base on retombe sur les agrégats figés de l'export.
  const A = useMemo(
    () => (isLive ? computeAnalytics(filtered) : hasData ? computeAnalytics([]) : FALLBACK_ANALYTICS),
    [filtered, isLive, hasData]
  );

  const pct = (v) => (A.total ? `${Math.round((v / A.total) * 100)}%` : '—');
  const filterActive = !!selectedCommercial || period !== 'all';
  const commercialBreakdown = isLive ? A.commerciauxLive : commerciaux.map((c) => [c.name, c.responses]);
  const selected = commerciaux.find((c) => c.id === selectedCommercial);

  const kpis = [
    { icon: 'doc', value: String(A.total), label: 'Réponses totales' },
    { icon: 'check', value: pct(A.pv), label: 'Déjà études PV' },
    { icon: 'calendar', value: A.avgConso.toLocaleString('fr-FR'), label: 'Conso moy. kWh/an' },
    { icon: 'chart', value: String(A.imminent), label: 'Projets imminents' },
    { icon: 'phone', value: String(A.reseaux), label: 'Via réseaux sociaux' },
  ];

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: C.navy, margin: '0 0 4px', letterSpacing: '-.02em' }}>
            Tableau de bord
          </h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>
            Analyse des questionnaires · Rhône Solaire Pro
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={onImport}
            disabled={importing || hasData}
            style={{
              padding: '8px 14px',
              borderRadius: 9,
              border: `1.5px solid ${C.border}`,
              background: isLive ? C.greenBg : C.white,
              color: isLive ? C.green : C.text,
              fontSize: 12,
              fontWeight: 700,
              cursor: importing || hasData ? 'default' : 'pointer',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {hasData
              ? `✓ Données réelles (${responses.length})`
              : importing
                ? 'Import en cours…'
                : 'Importer les réponses réelles'}
          </button>

          <select
            value={selectedCommercial}
            onChange={(ev) => setSelectedCommercial(ev.target.value)}
            style={selectStyle(!!selectedCommercial)}
          >
            <option value="">Tous les commerciaux</option>
            {commerciaux.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select value={period} onChange={(ev) => setPeriod(ev.target.value)} style={selectStyle(period !== 'all')}>
            {PERIODS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>

          {filterActive && (
            <button
              onClick={() => {
                setSelectedCommercial('');
                setPeriod('all');
              }}
              style={{
                padding: '8px 12px',
                borderRadius: 9,
                border: `1.5px solid ${C.orange}`,
                background: C.amberBg,
                fontSize: 12,
                fontWeight: 700,
                color: C.navy,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      <div style={{ ...grid(5), marginBottom: 8 }}>
        {kpis.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      {hasData && !isLive && (
        <div
          style={{
            padding: '16px 18px',
            borderRadius: 12,
            border: `1.5px solid ${C.amberBorder}`,
            background: C.amberBg,
            fontSize: 13,
            color: C.amberText,
            marginBottom: 8,
          }}
        >
          Aucune réponse ne correspond à ces filtres. Élargissez la période ou choisissez « Tous les commerciaux ».
        </div>
      )}

      <SectionTitle>Profil des prospects</SectionTitle>
      <div style={grid(3)}>
        <Card title="Avancement du projet">
          <PieChart entries={A.avancement} />
        </Card>
        <Card title="Tranche d'âge">
          <PieChart entries={A.age} />
        </Card>
        <Card title="Répartition par commercial">
          <BarRows entries={commercialBreakdown} />
        </Card>
      </div>

      <SectionTitle>Motivations &amp; Freins</SectionTitle>
      <div style={grid(2)}>
        <Card title="Motivations prioritaires (multi-choix)">
          <ChipCloud entries={A.motivations} total={A.total} />
        </Card>
        <Card title="Freins spécifiques (multi-choix)">
          <RankedList entries={A.freins} total={A.total} />
        </Card>
      </div>

      <SectionTitle>Attentes &amp; Priorités</SectionTitle>
      <div style={grid(3)}>
        <Card title="Attentes vis-à-vis du partenaire">
          <RankedList entries={A.attentesPartenaire} total={A.total} />
        </Card>
        <Card title="Attentes pour le RDV">
          <ChipCloud entries={A.attentesRdv} total={A.total} />
        </Card>
        <Card title="Point le plus important">
          <LeaderStat entries={A.pointImportant} />
        </Card>
      </div>

      <SectionTitle>Budget &amp; Financement</SectionTitle>
      <div style={grid(4)}>
        <Card title="Connaissance budgets">
          <PieChart entries={A.budgetConnaissance} />
        </Card>
        <Card title="Financement envisagé">
          <PieChart entries={A.financement} />
        </Card>
        <Card title="Échéance installation">
          <BarRows entries={A.echeance} />
        </Card>
        <Card title="Comment connu RSP">
          <PieChart entries={A.commentConnu} />
        </Card>
      </div>

      <SectionTitle>Consommation &amp; Évolution</SectionTitle>
      <div style={{ ...grid(3), marginBottom: 16 }}>
        <Card title="Distribution consommation (kWh/an)">
          <BarRows entries={A.consoBins} />
        </Card>
        <Card
          title={`Facture annuelle${A.avgFacture ? ` · moy. ${A.avgFacture.toLocaleString('fr-FR')} €` : ''}`}
        >
          <BarRows entries={A.factureBins} />
        </Card>
        <Card title="Évolution de consommation prévue (multi)">
          <ChipCloud entries={A.evolution} total={A.total} />
        </Card>
      </div>

      <SectionTitle>Profil énergétique &amp; bien</SectionTitle>
      <div style={{ ...grid(3), marginBottom: 16 }}>
        <Card title="Nature du bien">
          <PieChart entries={A.concerneQuoi} />
        </Card>
        <Card title="Fournisseur actuel">
          <BarRows entries={A.fournisseurs} />
        </Card>
        <Card title="A déjà changé de fournisseur">
          <PieChart entries={A.changeFournisseur} />
        </Card>
      </div>
      <div style={{ ...grid(3), marginBottom: 16 }}>
        <Card title="Valorisation du surplus connue (multi)">
          <ChipCloud entries={A.surplusConnu} total={A.total} />
        </Card>
        <Card title="Souhaite une batterie physique">
          <PieChart entries={A.souhaiteBatterie} />
        </Card>
        <Card title="Métiers les plus représentés">
          <BarRows entries={A.metiers} />
        </Card>
      </div>

      <CommercialRanking
        commerciaux={commerciaux}
        selectedId={selectedCommercial}
        onSelect={setSelectedCommercial}
      />
      {selected && <CommercialDetail commercial={selected} questions={questions} />}
    </div>
  );
}
