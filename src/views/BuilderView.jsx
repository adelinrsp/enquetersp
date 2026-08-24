/**
 * Builder de questionnaire : liste groupée par section, réordonnancement au
 * glisser-déposer, édition inline (admin) et masquage par commercial.
 */
import { Fragment, useState } from 'react';
import { C, TYPE_COLORS, TYPE_LABELS, TYPES_WITH_OPTIONS } from '../theme.js';
import { SECTIONS } from '../data/questions.js';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { Icon } from '../components/Icon.jsx';
import { TypeIcon } from '../components/TypeIcon.jsx';
import { useDragReorder } from '../hooks/useDragReorder.js';
import { initialsOf } from '../lib/format.js';

const smallInput = {
  padding: '8px 12px',
  borderRadius: 8,
  border: `1.5px solid ${C.border}`,
  fontSize: 13,
  outline: 'none',
  width: '100%',
};
const smallLabel = { fontSize: 12, fontWeight: 600, color: C.text };
const toolbarButton = {
  padding: '9px 18px',
  borderRadius: 10,
  background: C.bg,
  border: `1.5px solid ${C.border}`,
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  color: C.text,
};

/** Éditeur inline d'une question — réservé aux administrateurs. */
function QuestionEditor({ editor, onSave, onCancel }) {
  const { draft, update, addOption, updateOption, removeOption } = editor;
  return (
    <div style={{ padding: '0 16px 18px' }}>
      <div
        style={{
          borderTop: '1px solid #FEE89A',
          paddingTop: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={smallLabel}>Intitulé</label>
          <input value={draft.label} onChange={(ev) => update('label', ev.target.value)} style={smallInput} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={smallLabel}>Type</label>
            <select
              value={draft.type}
              onChange={(ev) => update('type', ev.target.value)}
              style={{ ...smallInput, background: C.white }}
            >
              {Object.entries(TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={smallLabel}>Section</label>
            <select
              value={draft.section}
              onChange={(ev) => update('section', ev.target.value)}
              style={{ ...smallInput, background: C.white }}
            >
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {TYPES_WITH_OPTIONS.includes(draft.type) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={smallLabel}>Options</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(draft.options || []).map((opt, oi) => (
                <div key={oi} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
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
                  marginTop: 2,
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
          <span style={{ fontSize: 12, fontWeight: 500, color: C.text }}>Obligatoire</span>
        </label>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onSave}
            style={{ padding: '8px 18px', borderRadius: 8, background: C.orange, border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer', color: C.navy }}
          >
            Enregistrer
          </button>
          <button
            onClick={onCancel}
            style={{ padding: '8px 18px', borderRadius: 8, background: C.bg, border: `1.5px solid ${C.border}`, fontSize: 13, fontWeight: 500, cursor: 'pointer', color: C.textMuted }}
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

/** Pastilles de visibilité par commercial (vue admin). */
function VisibilityChips({ question, commerciaux }) {
  return (
    <div style={{ display: 'flex', gap: 6, padding: '0 14px 12px', flexWrap: 'wrap' }}>
      {commerciaux.map((c) => {
        const hidden = !!question.hiddenBy?.[c.id];
        return (
          <div
            key={c.id}
            title={`${c.name} — ${hidden ? 'masquée' : 'affichée'}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '2px 8px 2px 2px',
              borderRadius: 20,
              background: hidden ? C.redBg : C.greenBg,
              border: `1px solid ${hidden ? C.redBorder : '#BBF7D0'}`,
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: hidden ? '#FCA5A5' : '#86EFAC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 7,
                fontWeight: 800,
                color: C.navy,
                flexShrink: 0,
              }}
            >
              {initialsOf(c.name)}
            </div>
            <span style={{ fontSize: 10, fontWeight: 600, color: hidden ? C.red : C.green }}>
              {hidden ? 'Masquée' : 'Visible'}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Aperçu déplié pour un commercial (lecture seule). */
function QuestionPreview({ question }) {
  return (
    <div style={{ padding: '0 16px 16px' }}>
      <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {question.options?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {question.options.map((opt) => (
              <span
                key={opt.id}
                style={{ padding: '4px 10px', borderRadius: 20, background: C.bg, border: `1px solid ${C.border}`, fontSize: 11.5, color: C.text }}
              >
                {opt.label}
              </span>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, color: C.muted }}>
          {question.required ? 'Question obligatoire' : 'Question facultative'}
        </div>
      </div>
    </div>
  );
}

function QuestionRow({
  question: q,
  index,
  isEditing,
  isAdmin,
  hiddenForMe,
  commerciaux,
  editor,
  onStartDrag,
  onToggleEdit,
  onToggleHidden,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}) {
  const tc = TYPE_COLORS[q.type] || TYPE_COLORS.text;
  const authorName =
    q.createdBy && q.createdBy !== 'admin'
      ? commerciaux.find((c) => c.id === q.createdBy)?.name
      : null;

  return (
    <div
      data-qi={index}
      style={{
        margin: '6px 16px 0',
        borderRadius: 10,
        overflow: 'hidden',
        background: isEditing ? C.amberBg : hiddenForMe ? C.bgSoft : C.white,
        border: `1.5px solid ${isEditing ? C.orange : C.border}`,
        boxShadow: '0 1px 3px rgba(0,0,0,.04)',
        opacity: hiddenForMe ? 0.55 : 1,
        transition: 'opacity .15s,border-color .15s',
      }}
    >
      <div
        onClick={onToggleEdit}
        style={{ padding: '11px 14px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
      >
        {/* L'ordre est commun à tous : seul un admin peut le modifier. */}
        <div
          onMouseDown={isAdmin ? (ev) => onStartDrag(index, ev) : undefined}
          title={isAdmin ? 'Glisser pour réordonner' : undefined}
          style={{
            cursor: isAdmin ? 'grab' : 'default',
            color: '#D1D5DB',
            userSelect: 'none',
            flexShrink: 0,
            display: 'grid',
            gridTemplateColumns: '4px 4px',
            gap: 3,
            padding: '2px 4px',
            opacity: isAdmin ? 1 : 0.35,
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: 'currentColor' }} />
          ))}
        </div>

        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: tc.bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <TypeIcon type={q.type} size={16} color={tc.color} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 13,
              color: hiddenForMe ? C.muted : C.navyInk,
              fontWeight: 500,
              lineHeight: 1.4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textDecoration: hiddenForMe ? 'line-through' : 'none',
            }}
          >
            {q.label}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
            <span style={{ fontSize: 11, color: tc.color, fontWeight: 600 }}>
              {TYPE_LABELS[q.type] || q.type}
            </span>
            {authorName && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: C.textMuted,
                  background: C.borderSoft,
                  padding: '1px 7px',
                  borderRadius: 20,
                }}
              >
                ajoutée par {authorName}
              </span>
            )}
          </div>
        </div>

        {hiddenForMe && (
          <span
            style={{
              padding: '2px 6px',
              borderRadius: 5,
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: '.04em',
              textTransform: 'uppercase',
              background: C.borderSoft,
              color: '#8792A6',
              flexShrink: 0,
            }}
          >
            Masquée
          </span>
        )}
        {q.required && (
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.orange, flexShrink: 0 }} />
        )}

        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {isAdmin ? (
            <>
              <button
                onClick={(ev) => {
                  ev.stopPropagation();
                  onToggleEdit();
                }}
                title={isEditing ? "Fermer l'éditeur" : 'Modifier la question'}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 7,
                  border: `1.5px solid ${isEditing ? C.orange : C.border}`,
                  background: isEditing ? '#FFF8D6' : C.bgSoft,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={isEditing ? 'x' : 'pencil'} size={14} color={isEditing ? C.orange : C.textMuted} />
              </button>
              <button
                onClick={(ev) => {
                  ev.stopPropagation();
                  onDelete();
                }}
                title="Supprimer la question"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 7,
                  border: `1.5px solid ${C.border}`,
                  background: C.bgSoft,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="trash" size={14} color={C.red} />
              </button>
            </>
          ) : (
            <button
              onClick={(ev) => {
                ev.stopPropagation();
                onToggleHidden();
              }}
              title={hiddenForMe ? 'Afficher la question' : 'Masquer la question'}
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                border: `1.5px solid ${C.border}`,
                background: C.bgSoft,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={hiddenForMe ? 'eyeOff' : 'eye'} size={14} color={C.textMuted} />
            </button>
          )}
        </div>
      </div>

      {isAdmin && <VisibilityChips question={q} commerciaux={commerciaux} />}
      {isEditing && isAdmin && editor.draft && (
        <QuestionEditor editor={editor} onSave={onSaveEdit} onCancel={onCancelEdit} />
      )}
      {isEditing && !isAdmin && <QuestionPreview question={q} />}
    </div>
  );
}

/**
 * Emplacement de dépôt : là où la question atterrira si on relâche.
 * Sa hauteur reprend celle de la carte déplacée, et la ligne d'origine n'est
 * pas rendue pendant le glissement — la hauteur totale de la liste reste donc
 * constante, sinon les lignes se décaleraient sous le curseur et la cible
 * oscillerait.
 */
function DropZone({ height }) {
  return (
    <div
      style={{
        margin: '6px 16px 0',
        height,
        borderRadius: 10,
        border: `2px dashed ${C.orange}`,
        background: 'rgba(255,190,0,.10)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: '.04em',
        textTransform: 'uppercase',
        color: C.orange,
      }}
    >
      Déposer ici
    </div>
  );
}

/** Carte fantôme suivant le curseur pendant le glissement. */
function DragGhost({ innerRef, question, size, origin }) {
  const tc = TYPE_COLORS[question.type] || TYPE_COLORS.text;
  return (
    <div
      ref={innerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: size.width,
        height: size.height,
        transform: `translate3d(${origin.x}px, ${origin.y}px, 0) rotate(-1.5deg)`,
        pointerEvents: 'none',
        zIndex: 1000,
        borderRadius: 10,
        background: C.white,
        border: `1.5px solid ${C.orange}`,
        boxShadow: '0 18px 40px rgba(0,29,61,.28)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '11px 14px',
        opacity: 0.97,
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: tc.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <TypeIcon type={question.type} size={16} color={tc.color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            color: C.navyInk,
            fontWeight: 500,
            lineHeight: 1.4,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {question.label}
        </div>
        <div style={{ fontSize: 11, color: tc.color, fontWeight: 600, marginTop: 2 }}>
          {TYPE_LABELS[question.type] || question.type}
        </div>
      </div>
    </div>
  );
}

/** Indicateur d'enregistrement — les mutations partent en base immédiatement. */
function SaveIndicator({ state }) {
  if (!state) return null;
  const [label, color] =
    state === 'saving'
      ? ['Enregistrement…', C.muted]
      : state === 'saved'
        ? ['✓ Enregistré', C.greenBright]
        : ["⚠ Échec de l'enregistrement", C.red];
  return (
    <span
      style={{ fontSize: 13, color, fontWeight: 600, animation: 'fadeIn .3s ease', whiteSpace: 'nowrap' }}
    >
      {label}
    </span>
  );
}

export function BuilderView({ questionnaire, commerciaux, user, isAdmin, onPreview }) {
  const {
    questions,
    sections,
    loading,
    saveState,
    editingId,
    editor,
    openSections,
    startEdit,
    cancelEdit,
    saveEdit,
    deleteQuestion,
    openAddModal,
    toggleSection,
    toggleHidden,
    reorder,
  } = questionnaire;

  // Le réordonnancement est global : réservé aux admins.
  const { listRef, ghostRef, start, dragging, overIndex, fromIndex, ghostSize, ghostOrigin } =
    useDragReorder(isAdmin ? reorder : () => {});
  const uid = user?.id;
  const draggedQuestion = dragging ? questions[fromIndex] : null;

  // Question en attente de confirmation de suppression.
  const [pendingDelete, setPendingDelete] = useState(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          padding: '18px 28px',
          background: C.white,
          borderBottom: `1.5px solid ${C.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          flexShrink: 0,
        }}
      >
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: C.navy, margin: '0 0 3px', letterSpacing: '-.02em' }}>
            Mon Questionnaire
          </h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>
            {questions.length} questions ·{' '}
            {isAdmin
              ? 'Glisser-déposer pour réordonner'
              : 'Choisissez les questions de votre questionnaire'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
          <SaveIndicator state={saveState} />
          <button onClick={openAddModal} style={toolbarButton}>
            + Question
          </button>
          <button onClick={onPreview} style={{ ...toolbarButton, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Icon name="eye" size={15} />
            Aperçu
          </button>
        </div>
      </div>

      <div
        ref={listRef}
        style={{ flex: 1, overflowY: 'auto', padding: '0 0 32px', userSelect: dragging ? 'none' : 'auto' }}
      >
        {loading && (
          <div style={{ padding: '32px 16px', textAlign: 'center', fontSize: 13, color: C.muted }}>
            Chargement du questionnaire…
          </div>
        )}

        {/* Dépôt tout en haut de la liste */}
        {dragging && overIndex === -1 && <DropZone height={ghostSize.height} />}

        {sections.map(({ name, items }) => {
          const isOpen = openSections[name] !== false;
          const hiddenCount = items.filter(({ q }) => Object.values(q.hiddenBy || {}).some(Boolean)).length;
          return (
            <div key={name}>
              <div
                onClick={() => toggleSection(name)}
                style={{
                  margin: '10px 16px 0',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  borderRadius: 10,
                  background: isOpen ? C.bgSoft : C.white,
                  border: `1.5px solid ${C.border}`,
                }}
              >
                <span
                  style={{
                    transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                    transition: 'transform .15s',
                    color: C.muted,
                    fontSize: 10,
                    flexShrink: 0,
                  }}
                >
                  ▶
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '.04em',
                    textTransform: 'uppercase',
                    color: C.text,
                    flex: 1,
                  }}
                >
                  {name}
                </span>
                {hiddenCount > 0 && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: C.red,
                      background: C.redBg,
                      padding: '2px 8px',
                      borderRadius: 20,
                    }}
                  >
                    {hiddenCount} masquée{hiddenCount > 1 ? 's' : ''}
                  </span>
                )}
                <span
                  style={{
                    fontSize: 11,
                    color: C.muted,
                    fontWeight: 600,
                    background: C.borderSoft,
                    padding: '2px 9px',
                    borderRadius: 20,
                  }}
                >
                  {items.length}
                </span>
              </div>

              {isOpen &&
                items.map(({ q, index }) => {
                  const isEditing = editingId === q.id;
                  // La carte déplacée quitte la liste : elle est représentée
                  // par la carte fantôme et par la zone de dépôt.
                  if (dragging && fromIndex === index) return null;
                  return (
                    <Fragment key={q.id}>
                      <QuestionRow
                        question={q}
                        index={index}
                        isEditing={isEditing}
                        isAdmin={isAdmin}
                        hiddenForMe={!isAdmin && !!q.hiddenBy?.[uid]}
                        commerciaux={commerciaux}
                        editor={editor}
                        onStartDrag={start}
                        onToggleEdit={() => (isEditing ? cancelEdit() : startEdit(q.id))}
                        onToggleHidden={() => toggleHidden(q.id)}
                        onSaveEdit={saveEdit}
                        onCancelEdit={cancelEdit}
                        onDelete={() => setPendingDelete(q)}
                      />
                      {dragging && overIndex === index && <DropZone height={ghostSize.height} />}
                    </Fragment>
                  );
                })}

              <div style={{ height: 14 }} />
            </div>
          );
        })}
      </div>

      {draggedQuestion && (
        <DragGhost
          innerRef={ghostRef}
          question={draggedQuestion}
          size={ghostSize}
          origin={ghostOrigin}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title={`Supprimer « ${pendingDelete.label} » ?`}
          warning="Cette question sera supprimée pour tous les commerciaux, y compris ceux qui l'utilisent déjà dans leur questionnaire."
          detail="Les réponses déjà enregistrées ne sont pas affectées. Cette action est définitive."
          confirmLabel="Supprimer définitivement"
          onConfirm={() => {
            deleteQuestion(pendingDelete.id);
            setPendingDelete(null);
          }}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
