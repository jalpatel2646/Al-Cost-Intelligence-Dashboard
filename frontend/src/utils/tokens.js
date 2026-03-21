/**
 * Design Tokens
 * Single source of truth for all colors, typography, and style constants.
 */

export const C = {
  bg:         '#080c14',
  bgDeep:     '#040810',
  card:       '#0d1420',
  cardHover:  '#111a2e',
  border:     '#1a2540',
  borderHover:'#2a3f66',
  accent:     '#00d4ff',
  accentDim:  '#00d4ff18',
  accentGlow: '0 0 20px #00d4ff44',
  green:      '#00ff88',
  greenDim:   '#00ff8818',
  red:        '#ff4757',
  redDim:     '#ff475718',
  amber:      '#ffa502',
  amberDim:   '#ffa50218',
  purple:     '#7c5cfc',
  purpleDim:  '#7c5cfc18',
  pink:       '#ff6b9d',
  text:       '#e8f4fd',
  textMuted:  '#6b8aad',
  textDim:    '#3a5070',
  gridLine:   '#0f1e35',
};

export const SEV = {
  high:   { color: C.red,   bg: C.redDim,   label: 'HIGH',   icon: '🔴' },
  medium: { color: C.amber, bg: C.amberDim, label: 'MEDIUM', icon: '🟡' },
  low:    { color: C.green, bg: C.greenDim, label: 'LOW',    icon: '🟢' },
};

export const RISK_COLOR = {
  low:    C.green,
  medium: C.amber,
  high:   C.red,
};

/** Base card style */
export const cardStyle = {
  background:   C.card,
  border:       `1px solid ${C.border}`,
  borderRadius: '12px',
  padding:      '20px',
};

/** Glowing card style */
export const cardGlowStyle = {
  background:   C.card,
  border:       `1px solid ${C.accent}55`,
  borderRadius: '12px',
  padding:      '20px',
  boxShadow:    C.accentGlow,
};

/** Shared input style */
export const inputStyle = {
  background:   '#070b12',
  border:       `1px solid ${C.border}`,
  borderRadius: '8px',
  color:        C.text,
  padding:      '10px 14px',
  fontFamily:   'inherit',
  fontSize:     '13px',
  outline:      'none',
  width:        '100%',
  transition:   'border-color 0.2s',
};

/** Outline button */
export const btnStyle = {
  background:     'transparent',
  border:         `1px solid ${C.accent}`,
  color:          C.accent,
  borderRadius:   '8px',
  padding:        '8px 16px',
  fontSize:       '12px',
  fontFamily:     'inherit',
  letterSpacing:  '0.5px',
  transition:     'all 0.2s',
  whiteSpace:     'nowrap',
};

/** Filled button */
export const btnFillStyle = {
  background:     C.accent,
  border:         `1px solid ${C.accent}`,
  color:          C.bg,
  borderRadius:   '8px',
  padding:        '8px 18px',
  fontSize:       '12px',
  fontFamily:     'inherit',
  fontWeight:     '700',
  letterSpacing:  '0.5px',
  transition:     'all 0.2s',
  whiteSpace:     'nowrap',
};

/** Small label above inputs/metrics */
export const labelStyle = {
  fontSize:      '10px',
  color:         C.textMuted,
  letterSpacing: '1.5px',
  marginBottom:  '6px',
  display:       'block',
  textTransform: 'uppercase',
};

/** Colored tag / badge */
export const tagStyle = (color) => ({
  background:    color + '22',
  color,
  border:        `1px solid ${color}44`,
  borderRadius:  '4px',
  padding:       '2px 8px',
  fontSize:      '10px',
  fontWeight:    '700',
  letterSpacing: '1px',
  display:       'inline-block',
  lineHeight:    '1.6',
});
