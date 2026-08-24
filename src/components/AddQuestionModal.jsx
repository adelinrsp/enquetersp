/** Modale de création d'une question. */
import { C, GRADIENT, TYPE_COLORS, TYPE_LABELS, TYPES_WITH_OPTIONS } from '../theme.js';
import { SECTIONS } from '../data/questions.js';

const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 6 };
const labelStyle = { fontSize: 13, fontWeight: 600, color: C.text };
const controlStyle = {
  padding: '10px 14px',
  borderRadius: 10,
  border: `1.5px solid ${C.border}`,
  fontSize: 14,
  outline: 'none',
  width: '100%',
};

export function AddQuestionModal({ adder, onConfirm, onClose }) {
  const { draft, update, addOption, updateOption, removeOption } = adder;
  if (!draft) return null;

  const canSubmit = !!draft.label.trim();

  return (
    <div
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,13,29,.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 200,
        animation: 'fadeIn .2s ease',
      }}
    >
      <div
        style={{
          background: C.white,
          borderRadius: 20,
          width: 500,
          maxHeight: '82vh',
          overflowY: 'auto',
          boxShadow: '0 28px 72px rgba(0,0,0,.25)',
          animation: 'fadeSlideIn .25s ease',
          padding: 28,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: C.navy, margin: 0 }}>Nouvelle question</h2>
          <button
            onClick={onClose}
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              border: `1.5px solid ${C.border}`,
              background: C.bgSoft,
              cursor: 'pointer',
              fontSize: 18,
              color: C.muted,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Intitulé *</label>
            <input
              value={draft.label}
              onChange={(ev) => update('label', ev.target.value)}
              placeholder="Ex : Quel est votre type de logement ?"
              autoFocus
              style={controlStyle}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={labelStyle}>Type de réponse</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 7 }}>
              {Object.entries(TYPE_LABELS).map(([v, l]) => {
                const tc = TYPE_COLORS[v] || TYPE_COLORS.text;
                const sel = draft.type === v;
                return (
                  <button
                    key={v}
                    onClick={() => update('type', v)}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 8,
                      cursor: 'pointer',
                      border: `2px solid ${sel ? tc.color : C.border}`,
                      background: sel ? tc.bg : C.white,
                      fontSize: 11,
                      fontWeight: 600,
                      color: sel ? tc.color : C.muted,
                    }}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Section</label>
            <select
              value={draft.section}
              onChange={(ev) => update('section', ev.target.value)}
              style={{ ...controlStyle, background: C.white }}
            >
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {TYPES_WITH_OPTIONS.includes(draft.type) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={labelStyle}>Options de réponse</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {(draft.options || []).map((opt, oi) => (
                  <div key={oi} style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                    <input
                      value={opt.label}
                      onChange={(ev) => updateOption(oi, ev.target.value)}
                      style={{ flex: 1, padding: '7px 10px', borderRadius: 7, border: `1.5px solid ${C.border}`, fontSize: 13 }}
                    />
                    <button
                      onClick={() => removeOption(oi)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.mutedLight, fontSize: 20, lineHeight: 1 }}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  onClick={addOption}
                  style={{
                    alignSelf: 'flex-start',
                    padding: '6px 12px',
                    borderRadius: 7,
                    border: '1.5px dashed #D1D5DB',
                    background: 'none',
                    fontSize: 12,
                    color: C.textMuted,
                    cursor: 'pointer',
                  }}
                >
                  + Ajouter
                </button>
              </div>
            </div>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={!!draft.required}
              onChange={(ev) => update('required', ev.target.checked)}
              style={{ width: 15, height: 15 }}
            />
            <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>Obligatoire</span>
          </label>

          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button
              onClick={onConfirm}
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 10,
                background: canSubmit ? GRADIENT.brand : C.bg,
                border: 'none',
                fontSize: 14,
                fontWeight: 700,
                cursor: canSubmit ? 'pointer' : 'default',
                color: canSubmit ? C.navy : C.mutedLight,
              }}
            >
              Ajouter la question
            </button>
            <button
              onClick={onClose}
              style={{
                padding: '12px 20px',
                borderRadius: 10,
                background: C.bg,
                border: `1.5px solid ${C.border}`,
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
                color: C.textMuted,
              }}
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
