/** Pictogramme représentant le type de réponse d'une question. */

const PATHS = {
  single: (
    <>
      <rect x={3} y={4} width={8} height={8} rx={1.5} />
      <rect x={13} y={4} width={8} height={8} rx={1.5} />
      <rect x={3} y={14} width={8} height={6} rx={1.5} />
    </>
  ),
  multiple: (
    <>
      <rect x={3} y={5} width={4} height={4} rx={1} />
      <line x1={11} y1={7} x2={21} y2={7} />
      <rect x={3} y={15} width={4} height={4} rx={1} />
      <line x1={11} y1={17} x2={21} y2={17} />
    </>
  ),
  priority: (
    <>
      <line x1={4} y1={20} x2={4} y2={4} />
      <line x1={4} y1={6} x2={12} y2={6} />
      <line x1={4} y1={12} x2={16} y2={12} />
      <line x1={4} y1={18} x2={20} y2={18} />
    </>
  ),
  text: (
    <>
      <line x1={3} y1={8} x2={21} y2={8} />
      <line x1={3} y1={14} x2={14} y2={14} />
    </>
  ),
  'long-text': (
    <>
      <line x1={3} y1={6} x2={21} y2={6} />
      <line x1={3} y1={12} x2={21} y2={12} />
      <line x1={3} y1={18} x2={14} y2={18} />
    </>
  ),
  consumption: <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />,
};

export function TypeIcon({ type, size = 16, color = 'currentColor' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[type] || PATHS.text}
    </svg>
  );
}
