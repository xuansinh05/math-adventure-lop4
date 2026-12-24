/** Bộ phong cách SVG "3D hoạt hình": gradient, vệt sáng, viền đậm, bóng đổ. */

export const FIGURE_INK = '#1f2a44';
export const FIGURE_STROKE = 2.6;

export const FIGURE_PALETTE = {
  ray: '#1d5fbf',
  rayDeep: '#164a96',
  fill: '#7eb6ff',
  fillDeep: '#3d7ad6',
  highlight: '#ffffff',
  wood: '#c48a4a',
  woodDeep: '#7a4a21',
  paper: '#fff8ec',
  gold: '#f5b700',
  goldDeep: '#c99600',
  mint: '#3cb371',
  mintDeep: '#23612a',
  coral: '#e07a3d',
  coralDeep: '#9a3412',
  lilac: '#8b6ad6',
  lilacDeep: '#5b3a9e',
} as const;

export const dropShadow = {
  dx: 0,
  dy: 3,
  stdDeviation: 2.2,
  floodColor: '#1f2a44',
  floodOpacity: 0.28,
} as const;
