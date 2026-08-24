/**
 * Boîte de confirmation intégrée à l'application, en remplacement de
 * `window.confirm` : la boîte native du navigateur ne peut pas être mise en
 * forme, ne porte pas la charte, et ne permet pas de hiérarchiser
 * l'avertissement d'une action irréversible.
 */
import { C } from '../theme.js';
import { Icon } from './Icon.jsx';

export function ConfirmDialog({
  title,
  warning,
  detail,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  onConfirm,
  onCancel,
}) {
  return (
    <div
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onCancel();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,13,29,.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 300,
        animation: 'fadeIn .2s ease',
      }}
    >
      <div
        style={{
          background: C.white,
          borderRadius: 20,
          width: 440,
          maxWidth: 'calc(100vw - 32px)',
          boxShadow: '0 28px 72px rgba(0,0,0,.25)',
          animation: 'fadeSlideIn .25s ease',
          padding: 28,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: C.redBg,
              border: `1.5px solid ${C.redBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon name="warning" size={22} color={C.red} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '.1em',
                textTransform: 'uppercase',
                color: C.red,
                marginBottom: 3,
              }}
            >
              Attention
            </div>
            <h2
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: C.navy,
                margin: 0,
                lineHeight: 1.3,
                letterSpacing: '-.01em',
              }}
            >
              {title}
            </h2>
          </div>
        </div>

        <div
          style={{
            background: C.redBg,
            border: `1.5px solid ${C.redBorder}`,
            borderRadius: 10,
            padding: '12px 14px',
            fontSize: 13.5,
            lineHeight: 1.5,
            color: '#991B1B',
            fontWeight: 600,
            marginBottom: detail ? 12 : 22,
          }}
        >
          {warning}
        </div>

        {detail && (
          <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.5, margin: '0 0 22px' }}>{detail}</p>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={onConfirm}
            autoFocus
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 10,
              background: C.red,
              border: 'none',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              color: C.white,
            }}
          >
            {confirmLabel}
          </button>
          <button
            onClick={onCancel}
            style={{
              padding: '12px 22px',
              borderRadius: 10,
              background: C.bg,
              border: `1.5px solid ${C.border}`,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              color: C.textMuted,
            }}
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
