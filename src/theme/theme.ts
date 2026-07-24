import { colors } from './colors';

export const theme = {
  colors,
  fonts: {
    ui: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    heading: "'Orbitron', 'Inter', sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
    document: "'Inter', 'Segoe UI', 'Arial', sans-serif",
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    xxl: '32px',
  },
  radius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  shadows: {
    sm: '0 2px 4px rgba(0,0,0,0.3)',
    md: '0 4px 12px rgba(0,0,0,0.4)',
    lg: '0 8px 24px rgba(0,0,0,0.5)',
    glow: `0 0 20px ${colors.primaryGlow}`,
    glowSecondary: `0 0 20px ${colors.secondaryGlow}`,
    glowAccent: `0 0 20px ${colors.accentGlow}`,
  },
  transitions: {
    fast: '0.15s ease',
    normal: '0.25s ease',
    slow: '0.4s ease',
  },
} as const;

export type Theme = typeof theme;
