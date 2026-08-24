/**
 * Jeu d'icônes SVG de l'application (trait 24x24, style Feather).
 * `PATHS` ne contient que le contenu du <svg> — l'enveloppe et ses
 * attributs (taille, couleur, épaisseur) sont appliqués par <Icon />.
 * Chaque entrée reçoit la couleur : certaines icônes en ont besoin pour
 * remplir une forme (`fill`), pas seulement pour le trait.
 */

const PATHS = {
  sun: (color) => (
    <>
      <circle cx={12} cy={12} r={5} fill={color} stroke="none" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </>
  ),
  layout: (color) => (
    <>
      <rect x={3} y={3} width={18} height={18} rx={2} />
      <line x1={9} y1={3} x2={9} y2={21} />
      <line x1={3} y1={9} x2={9} y2={9} />
    </>
  ),
  doc: (color) => (
    <>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6" />
      <line x1={16} y1={13} x2={8} y2={13} />
      <line x1={16} y1={17} x2={8} y2={17} />
      <line x1={10} y1={9} x2={8} y2={9} />
    </>
  ),
  logout: (color) => (
    <>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1={21} y1={12} x2={9} y2={12} />
    </>
  ),
  eye: (color) => (
    <>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx={12} cy={12} r={3} />
    </>
  ),
  eyeOff: (color) => (
    <>
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
      <line x1={1} y1={1} x2={23} y2={23} />
    </>
  ),
  pencil: (color) => (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
    </>
  ),
  check: (color) => (
    <>
      <polyline points="20 6 9 17 4 12" />
    </>
  ),
  x: (color) => (
    <>
      <line x1={18} y1={6} x2={6} y2={18} />
      <line x1={6} y1={6} x2={18} y2={18} />
    </>
  ),
  user: (color) => (
    <>
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx={12} cy={7} r={4} />
    </>
  ),
  money: (color) => (
    <>
      <rect x={2} y={6} width={20} height={12} rx={2} />
      <circle cx={12} cy={12} r={3} />
    </>
  ),
  bank: (color) => (
    <>
      <path d="M12 2L2 10h20L12 2z" />
      <line x1={5} y1={10} x2={5} y2={19} />
      <line x1={9} y1={10} x2={9} y2={19} />
      <line x1={15} y1={10} x2={15} y2={19} />
      <line x1={19} y1={10} x2={19} y2={19} />
      <line x1={2} y1={21} x2={22} y2={21} />
    </>
  ),
  scale: (color) => (
    <>
      <line x1={12} y1={3} x2={12} y2={21} />
      <path d="M5 7l-3 6a3 3 0 006 0z" />
      <path d="M19 7l-3 6a3 3 0 006 0z" />
      <line x1={5} y1={7} x2={19} y2={7} />
      <line x1={7} y1={21} x2={17} y2={21} />
    </>
  ),
  search: (color) => (
    <>
      <circle cx={11} cy={11} r={8} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
    </>
  ),
  phone: (color) => (
    <>
      <rect x={7} y={2} width={10} height={20} rx={2} />
      <line x1={11} y1={18} x2={13} y2={18} />
    </>
  ),
  users: (color) => (
    <>
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx={9} cy={7} r={4} />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </>
  ),
  chat: (color) => (
    <>
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
    </>
  ),
  calendar: (color) => (
    <>
      <rect x={3} y={4} width={18} height={18} rx={2} />
      <line x1={16} y1={2} x2={16} y2={6} />
      <line x1={8} y1={2} x2={8} y2={6} />
      <line x1={3} y1={10} x2={21} y2={10} />
    </>
  ),
  ban: (color) => (
    <>
      <circle cx={12} cy={12} r={10} />
      <line x1={4.9} y1={4.9} x2={19.1} y2={19.1} />
    </>
  ),
  car: (color) => (
    <>
      <path d="M5 17h14l-1.5-5.5a2 2 0 00-1.9-1.5H8.4a2 2 0 00-1.9 1.5L5 17z" />
      <circle cx={7.5} cy={17.5} r={1.8} />
      <circle cx={16.5} cy={17.5} r={1.8} />
    </>
  ),
  waves: (color) => (
    <>
      <path d="M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M2 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      <path d="M2 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
    </>
  ),
  snowflake: (color) => (
    <>
      <line x1={12} y1={2} x2={12} y2={22} />
      <line x1={3.3} y1={7} x2={20.7} y2={17} />
      <line x1={3.3} y1={17} x2={20.7} y2={7} />
    </>
  ),
  thermometer: (color) => (
    <>
      <path d="M14 14.76V4a2 2 0 10-4 0v10.76a4 4 0 104 0z" />
    </>
  ),
  sparkles: (color) => (
    <>
      <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
      <path d="M18 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />
    </>
  ),
  plus: (color) => (
    <>
      <line x1={12} y1={5} x2={12} y2={19} />
      <line x1={5} y1={12} x2={19} y2={12} />
    </>
  ),
  bolt: (color) => (
    <>
      <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
    </>
  ),
  warning: (color) => (
    <>
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <line x1={12} y1={9} x2={12} y2={13} />
      <line x1={12} y1={17} x2={12.01} y2={17} />
    </>
  ),
  trash: (color) => (
    <>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
    </>
  ),
  chart: (color) => (
    <>
      <line x1={18} y1={20} x2={18} y2={10} />
      <line x1={12} y1={20} x2={12} y2={4} />
      <line x1={6} y1={20} x2={6} y2={14} />
    </>
  ),
};

export function Icon({ name, size = 18, color = 'currentColor', strokeWidth = 2 }) {
  const build = PATHS[name];
  if (!build) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {build(color)}
    </svg>
  );
}

export const ICON_NAMES = Object.keys(PATHS);
