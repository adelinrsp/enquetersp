/** Parcours du questionnaire côté prospect : une question par écran. */
import { useCallback, useMemo, useState } from 'react';
import { C, GRADIENT } from '../theme.js';
import { Icon } from '../components/Icon.jsx';
import { QuestionInput } from '../components/QuestionInput.jsx';

/** Au-delà de ce nombre de questions, on affiche « n / total » au lieu des points. */
const MAX_DOTS = 14;

function CompletionScreen({ saveState, user, onRestart }) {
  const message =
    saveState === 'saving'
      ? 'Enregistrement en cours…'
      : saveState === 'error'
        ? "Échec de l'enregistrement — vérifiez votre connexion et réessayez."
        : `Réponses enregistrées en base${user?.name ? ` au nom de ${user.name}` : ''}.`;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: 24,
        animation: 'fadeSlideIn .4s ease',
        background: C.bg,
      }}
    >
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: GRADIENT.brand,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="sun" size={40} color={C.navy} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: C.navy, margin: '0 0 8px', letterSpacing: '-.02em' }}>
          Questionnaire complété !
        </h2>
        <p style={{ fontSize: 15, color: saveState === 'error' ? C.red : '#5A6B7B', margin: 0 }}>{message}</p>
      </div>
      <button
        onClick={onRestart}
        style={{
          padding: '12px 32px',
          borderRadius: 10,
          background: GRADIENT.brand,
          border: 'none',
          fontSize: 14,
          fontWeight: 700,
          cursor: 'pointer',
          color: C.navy,
        }}
      >
        ↩ Nouveau questionnaire
      </button>
    </div>
  );
}

export function FormView({ questions, user, saveState, onSubmit, onResetSaveState, onBack }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);

  const uid = user?.id;

  /** Questions réellement posées : masquage par commercial + conditions showIf. */
  const visible = useMemo(
    () =>
      questions.filter((q) => {
        if (q.hiddenBy?.[uid]) return false;
        if (q.showIf && answers[q.showIf.q] !== q.showIf.value) return false;
        return true;
      }),
    [questions, answers, uid]
  );

  const total = visible.length;
  const question = visible[index];

  const setAnswer = useCallback((qId, val) => {
    setAnswers((a) => ({ ...a, [qId]: val }));
  }, []);

  const next = useCallback(() => {
    if (index < total - 1) {
      setIndex(index + 1);
      return;
    }
    setDone(true);
    onSubmit(answers);
  }, [index, total, answers, onSubmit]);

  const restart = useCallback(() => {
    setIndex(0);
    setAnswers({});
    setDone(false);
    onResetSaveState();
  }, [onResetSaveState]);

  if (done) return <CompletionScreen saveState={saveState} user={user} onRestart={restart} />;
  if (!question) return null;

  const progress = Math.round((index / total) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg }}>
      <div style={{ height: 4, background: C.border }}>
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: GRADIENT.brandH,
            transition: 'width .4s ease',
            borderRadius: '0 2px 2px 0',
          }}
        />
      </div>

      <div
        style={{
          padding: '16px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: C.white,
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: GRADIENT.brand,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="sun" size={18} color={C.navy} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>Rhône Solaire Pro</div>
            <div style={{ fontSize: 12, color: C.muted }}>
              Question {index + 1} sur {total}
            </div>
          </div>
        </div>
        <button
          onClick={onBack}
          style={{
            background: 'none',
            border: `1.5px solid ${C.border}`,
            borderRadius: 8,
            padding: '7px 14px',
            fontSize: 12,
            cursor: 'pointer',
            color: C.textMuted,
          }}
        >
          ← Retour au builder
        </button>
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 60px',
          overflowY: 'auto',
        }}
      >
        <div
          key={`q-${index}`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 36,
            width: '100%',
            animation: 'fadeSlideIn .3s ease',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 640 }}>
            {question.required && (
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: C.orange,
                  letterSpacing: '.08em',
                  textTransform: 'uppercase',
                  marginBottom: 10,
                }}
              >
                ● Obligatoire
              </div>
            )}
            <h2 style={{ fontSize: 26, fontWeight: 800, color: C.navy, margin: 0, lineHeight: 1.3, letterSpacing: '-.01em' }}>
              {question.label}
            </h2>
          </div>

          <QuestionInput
            question={question}
            value={answers[question.id]}
            onChange={(val) => setAnswer(question.id, val)}
            extra={answers[`${question.id}__extra`] || ''}
            onExtraChange={(val) => setAnswer(`${question.id}__extra`, val)}
            onAdvance={next}
          />
        </div>
      </div>

      <div
        style={{
          padding: '20px 40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: `1px solid ${C.border}`,
          background: C.white,
        }}
      >
        <button
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          style={{
            padding: '11px 22px',
            borderRadius: 10,
            border: `2px solid ${C.border}`,
            background: index === 0 ? C.bgSoft : C.white,
            fontSize: 14,
            fontWeight: 600,
            cursor: index === 0 ? 'default' : 'pointer',
            color: index === 0 ? C.mutedLight : C.text,
          }}
        >
          ← Retour
        </button>

        {total <= MAX_DOTS ? (
          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            {Array.from({ length: total }, (_, i) => (
              <div
                key={i}
                style={{
                  width: i === index ? 22 : 7,
                  height: 7,
                  borderRadius: 4,
                  background: i < index ? C.orange : i === index ? C.navy : C.border,
                  transition: 'all .3s ease',
                }}
              />
            ))}
          </div>
        ) : (
          <span style={{ fontSize: 13, color: C.muted, fontWeight: 600 }}>
            {index + 1} / {total}
          </span>
        )}

        <button
          onClick={next}
          style={{
            padding: '11px 26px',
            borderRadius: 10,
            border: 'none',
            background: GRADIENT.brand,
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            color: C.navy,
          }}
        >
          {index === total - 1 ? 'Soumettre ✓' : 'Suivant →'}
        </button>
      </div>
    </div>
  );
}
