/**
 * Saisie d'une réponse, un composant par type de question.
 * Chaque composant reçoit `value` / `onChange`, plus `extra` / `onExtraChange`
 * pour les options « Autre — précisez… ».
 */
import { C } from '../theme.js';
import { Icon } from './Icon.jsx';

const BD = C.border;
const OR = C.orange;

function ExtraInput({ option, value, onChange }) {
  return (
    <input
      value={value}
      autoFocus
      onClick={(ev) => ev.stopPropagation()}
      onChange={(ev) => onChange(ev.target.value)}
      placeholder={option.inputPlaceholder || 'Précisez…'}
      style={{
        marginTop: 10,
        width: '100%',
        padding: '9px 12px',
        borderRadius: 8,
        border: `1.5px solid ${OR}`,
        fontSize: 13,
        outline: 'none',
      }}
    />
  );
}

function SingleChoice({ question, value, onChange, extra, onExtraChange, onAdvance }) {
  const opts = question.options || [];
  const cols = opts.length <= 3 ? opts.length : opts.length === 4 ? 2 : 3;
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols},minmax(0,1fr))`,
        gap: 14,
        width: '100%',
        maxWidth: opts.length <= 3 ? 720 : 820,
      }}
    >
      {opts.map((opt) => {
        const sel = value === opt.id;
        return (
          <div
            key={opt.id}
            onClick={() => {
              onChange(opt.id);
              // Enchaînement automatique, sauf si l'option ouvre un champ libre.
              if (!opt.hasInput) setTimeout(onAdvance, 350);
            }}
            style={{
              padding: '22px 18px',
              borderRadius: 14,
              border: `2.5px solid ${sel ? OR : BD}`,
              background: sel ? C.amberBg : C.white,
              boxShadow: sel ? '0 0 0 4px rgba(255,190,0,.15)' : '0 2px 10px rgba(0,0,0,.06)',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all .15s',
            }}
          >
            {opt.icon && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                <Icon name={opt.icon} size={26} color={sel ? OR : C.muted} />
              </div>
            )}
            <div style={{ fontSize: 14, fontWeight: sel ? 700 : 500, color: sel ? C.navy : C.text, lineHeight: 1.4 }}>
              {opt.label}
            </div>
            {sel && opt.hasInput && <ExtraInput option={opt} value={extra} onChange={onExtraChange} />}
          </div>
        );
      })}
    </div>
  );
}

function MultipleChoice({ question, value, onChange, extra, onExtraChange }) {
  const picked = value || [];
  const toggle = (id) => onChange(picked.includes(id) ? picked.filter((o) => o !== id) : [...picked, id]);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', maxWidth: 760, width: '100%' }}>
      {(question.options || []).map((opt) => {
        const sel = picked.includes(opt.id);
        return (
          <div
            key={opt.id}
            onClick={() => toggle(opt.id)}
            style={{
              padding: '12px 18px',
              borderRadius: 12,
              border: `2px solid ${sel ? OR : BD}`,
              background: sel ? C.amberBg : C.white,
              boxShadow: sel ? '0 0 0 3px rgba(255,190,0,.15)' : '0 1px 4px rgba(0,0,0,.06)',
              cursor: 'pointer',
              transition: 'all .15s',
              minWidth: opt.hasInput && sel ? 260 : 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 5,
                  border: `2px solid ${sel ? OR : '#D1D5DB'}`,
                  background: sel ? OR : C.white,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: 11,
                  fontWeight: 800,
                  color: C.navy,
                }}
              >
                {sel ? '✓' : ''}
              </span>
              {opt.icon && <Icon name={opt.icon} size={18} color={sel ? OR : C.muted} />}
              <span style={{ fontSize: 13.5, fontWeight: sel ? 700 : 500, color: sel ? C.navy : C.text }}>
                {opt.label}
              </span>
            </div>
            {sel && opt.hasInput && <ExtraInput option={opt} value={extra} onChange={onExtraChange} />}
          </div>
        );
      })}
    </div>
  );
}

/** Classement par ordre de clic : le rang affiché est la position dans le tableau. */
function PriorityChoice({ question, value, onChange }) {
  const order = value || [];
  const toggle = (id) => onChange(order.includes(id) ? order.filter((o) => o !== id) : [...order, id]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%', maxWidth: 640 }}>
      <div style={{ fontSize: 12.5, color: C.textMuted, textAlign: 'center' }}>
        Cliquez dans l’ordre d’importance — 1 = le plus important
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 11, justifyContent: 'center' }}>
        {(question.options || []).map((opt) => {
          const rank = order.indexOf(opt.id);
          const sel = rank >= 0;
          return (
            <div
              key={opt.id}
              onClick={() => toggle(opt.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '11px 16px',
                borderRadius: 999,
                border: `2px solid ${sel ? OR : BD}`,
                background: sel ? C.amberBg : C.white,
                cursor: 'pointer',
                transition: 'all .15s',
              }}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  flexShrink: 0,
                  background: sel ? OR : C.bg,
                  border: sel ? 'none' : `1.5px solid ${BD}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 800,
                  color: C.navy,
                }}
              >
                {sel ? rank + 1 : ''}
              </span>
              <span style={{ fontSize: 13.5, fontWeight: sel ? 700 : 500, color: sel ? C.navy : C.text }}>
                {opt.label}
              </span>
            </div>
          );
        })}
      </div>
      {order.length > 0 && (
        <button
          onClick={() => onChange([])}
          style={{
            alignSelf: 'center',
            background: 'none',
            border: 'none',
            fontSize: 12,
            color: C.muted,
            cursor: 'pointer',
            textDecoration: 'underline',
          }}
        >
          Réinitialiser le classement
        </button>
      )}
    </div>
  );
}

function ConsumptionInput({ value, onChange }) {
  const val = value || {};
  const field = (key, label, unit, placeholder) => (
    <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1 }}>
      <label style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{label}</label>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '12px 16px',
          borderRadius: 12,
          border: `2px solid ${BD}`,
          background: C.white,
          boxShadow: '0 2px 8px rgba(0,0,0,.04)',
        }}
      >
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={val[key] ?? ''}
          onChange={(ev) => {
            const raw = ev.target.value;
            onChange({ ...val, [key]: raw === '' ? '' : Number(raw) });
          }}
          placeholder={placeholder}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontSize: 16,
            fontWeight: 600,
            color: C.navy,
            background: 'transparent',
            width: '100%',
          }}
        />
        <span style={{ fontSize: 13, fontWeight: 700, color: C.muted, flexShrink: 0 }}>{unit}</span>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', gap: 16, width: '100%', maxWidth: 560 }}>
      {field('kwh', 'Consommation annuelle', 'kWh', '5000')}
      {field('euros', 'Facture annuelle', '€', '900')}
    </div>
  );
}

function TextInput({ question, value, onChange, onAdvance }) {
  const long = question.type === 'long-text';
  const Tag = long ? 'textarea' : 'input';
  return (
    <Tag
      value={value || ''}
      onChange={(ev) => onChange(ev.target.value)}
      onKeyDown={(ev) => {
        if (ev.key === 'Enter' && !ev.shiftKey && !long) {
          ev.preventDefault();
          onAdvance();
        }
      }}
      placeholder={question.placeholder || 'Votre réponse…'}
      rows={long ? 5 : undefined}
      style={{
        width: '100%',
        maxWidth: 560,
        padding: '14px 18px',
        borderRadius: 12,
        border: `2px solid ${BD}`,
        fontSize: 15,
        color: C.navyInk,
        outline: 'none',
        resize: long ? 'vertical' : undefined,
        background: C.white,
        boxShadow: '0 2px 8px rgba(0,0,0,.04)',
      }}
    />
  );
}

const BY_TYPE = {
  single: SingleChoice,
  multiple: MultipleChoice,
  priority: PriorityChoice,
  consumption: ConsumptionInput,
  text: TextInput,
  'long-text': TextInput,
};

export function QuestionInput(props) {
  const Component = BY_TYPE[props.question.type];
  if (!Component) return <div style={{ color: C.muted, fontStyle: 'italic' }}>Type non supporté</div>;
  return <Component {...props} />;
}
