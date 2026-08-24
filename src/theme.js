/**
 * Design tokens de l'application. Toutes les couleurs codées en dur dans les
 * anciens styles inline sont centralisées ici.
 */
export const C = {
  navy: '#001D3D',
  navyDeep: '#001228',
  navyInk: '#0D1B2A',
  orange: '#FFBE00',
  orangeDark: '#FF8C00',
  border: '#E2E8EF',
  borderSoft: '#EEF1F6',
  bg: '#F4F6FB',
  bgSoft: '#F8F9FB',
  white: '#FFFFFF',
  text: '#374151',
  textMuted: '#6B7A9B',
  muted: '#9BA5B7',
  mutedLight: '#C4CDD8',
  green: '#16A34A',
  greenBright: '#22C55E',
  greenBg: '#F0FDF4',
  red: '#DC2626',
  redBg: '#FEF2F2',
  redBorder: '#FECACA',
  amberBg: '#FFFBEB',
  amberBorder: '#FDE68A',
  amberText: '#92400E',
};

export const GRADIENT = {
  brand: `linear-gradient(135deg,${C.orange},${C.orangeDark})`,
  brandH: `linear-gradient(90deg,${C.orange},${C.orangeDark})`,
  login: `linear-gradient(145deg,${C.navy} 0%,#00264D 55%,#003870 100%)`,
};

/** Palette des graphiques (ordre significatif). */
export const PALETTE = [
  '#FFBE00',
  '#001D3D',
  '#FF8C00',
  '#3B82F6',
  '#9BA5B7',
  '#22C55E',
  '#DC2626',
];

export const TYPE_LABELS = {
  single: 'Choix unique',
  multiple: 'Choix multiple',
  priority: 'Priorisation',
  text: 'Texte',
  'long-text': 'Textarea',
  consumption: 'Consommation',
};

export const TYPE_COLORS = {
  single: { bg: '#EEF2FF', color: '#4F46E5' },
  multiple: { bg: '#FFF7ED', color: '#EA580C' },
  priority: { bg: '#F5F3FF', color: '#7C3AED' },
  text: { bg: '#F0F9FF', color: '#0284C7' },
  'long-text': { bg: '#F0FDF4', color: '#16A34A' },
  consumption: { bg: '#FDF2F8', color: '#DB2777' },
};

/** Types de questions qui portent une liste d'options éditables. */
export const TYPES_WITH_OPTIONS = ['single', 'multiple', 'priority'];
