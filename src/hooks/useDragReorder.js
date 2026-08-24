/**
 * Réordonnancement à la souris de la liste de questions.
 *
 * Les éléments déplaçables portent `data-qi` = index dans le tableau canonique
 * (cf. lib/questionOrder.js), qui est aussi leur ordre d'affichage.
 *
 * Pendant le glissement, la carte suit le curseur. Sa position est appliquée
 * **impérativement** via `ghostRef` plutôt que par un state : re-rendre les 26
 * lignes à chaque `mousemove` serait inutilement coûteux. Seul le changement
 * de cible de dépôt déclenche un rendu.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

const IDLE = { dragging: false, from: null, over: null, width: 0, height: 0, x: 0, y: 0 };

export function useDragReorder(onReorder) {
  const listRef = useRef(null);
  const ghostRef = useRef(null);
  const drag = useRef({ active: false, from: null, over: null, offsetX: 0, offsetY: 0 });
  const [state, setState] = useState(IDLE);
  const handlers = useRef({});

  const start = useCallback(
    (index, ev) => {
      ev.preventDefault();
      const row = ev.currentTarget.closest('[data-qi]');
      if (!row) return;
      const rect = row.getBoundingClientRect();

      // Décalage curseur/carte : la carte reste « attrapée » au même endroit
      // au lieu de sauter pour se centrer sur le pointeur.
      drag.current = {
        active: true,
        from: index,
        over: index,
        offsetX: ev.clientX - rect.left,
        offsetY: ev.clientY - rect.top,
      };
      setState({
        dragging: true,
        from: index,
        over: index,
        width: rect.width,
        height: rect.height,
        x: rect.left,
        y: rect.top,
      });

      const moveGhost = (e) => {
        const ghost = ghostRef.current;
        if (!ghost) return;
        const x = e.clientX - drag.current.offsetX;
        const y = e.clientY - drag.current.offsetY;
        ghost.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(-1.5deg)`;
      };

      const onMove = (e) => {
        if (!drag.current.active) return;
        moveGhost(e);
        if (!listRef.current) return;

        // Cible = dernière ligne dont le milieu est au-dessus du curseur.
        // -1 = au-dessus de tout, ce qui permet de déposer en tête de liste.
        // La ligne d'origine n'est pas rendue pendant le glissement, elle ne
        // peut donc pas être sa propre cible.
        let next = -1;
        listRef.current.querySelectorAll('[data-qi]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.height === 0) return; // ligne masquée : rect vide, à ignorer
          if (e.clientY > r.top + r.height / 2) next = parseInt(el.getAttribute('data-qi'), 10);
        });
        if (next !== drag.current.over) {
          drag.current.over = next;
          setState((s) => ({ ...s, over: next }));
        }
      };

      const onUp = () => {
        const { from, over } = drag.current;
        drag.current = { active: false, from: null, over: null, offsetX: 0, offsetY: 0 };
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        document.body.style.cursor = '';
        setState(IDLE);
        onReorder(from, over);
      };

      handlers.current = { onMove, onUp };
      document.body.style.cursor = 'grabbing';
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [onReorder]
  );

  // Filet de sécurité : démontage en plein glisser.
  useEffect(
    () => () => {
      const { onMove, onUp } = handlers.current;
      if (onMove) window.removeEventListener('mousemove', onMove);
      if (onUp) window.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
    },
    []
  );

  return {
    listRef,
    ghostRef,
    start,
    dragging: state.dragging,
    fromIndex: state.from,
    overIndex: state.over,
    ghostSize: { width: state.width, height: state.height },
    ghostOrigin: { x: state.x, y: state.y },
  };
}
