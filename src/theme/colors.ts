export const colors = {
  // Core backgrounds
  bg: '#0a0a12',
  surface: '#141428',
  surfaceLight: '#1e1e3a',
  surfaceHover: '#252550',
  surfaceBorder: '#2a2a5a',

  // Accent colors - Hyperlight Drifter + Quantum
  primary: '#e85d9b',
  primaryGlow: 'rgba(232, 93, 155, 0.3)',
  primaryMuted: '#c44d85',
  secondary: '#00e5ff',
  secondaryGlow: 'rgba(0, 229, 255, 0.3)',
  secondaryMuted: '#00b8cc',
  accent: '#7b2ff7',
  accentGlow: 'rgba(123, 47, 247, 0.3)',
  accentMuted: '#6524cc',

  // Text
  text: '#e0e0f0',
  textSecondary: '#a0a0c0',
  textMuted: '#6a6a8a',
  textInverse: '#0a0a12',

  // Semantic
  success: '#00ffa3',
  successGlow: 'rgba(0, 255, 163, 0.2)',
  warning: '#ffb700',
  warningGlow: 'rgba(255, 183, 0, 0.2)',
  error: '#ff3366',
  errorGlow: 'rgba(255, 51, 102, 0.2)',

  // Document
  docBg: '#ffffff',
  docBgDark: '#1a1a2e',
  docText: '#1a1a2e',
  docTextDark: '#d0d0e8',

  // Scrollbar
  scrollTrack: '#141428',
  scrollThumb: '#2a2a5a',
  scrollThumbHover: '#3a3a6a',

  // Gradients
  gradientPrimary: 'linear-gradient(135deg, #e85d9b 0%, #7b2ff7 100%)',
  gradientSecondary: 'linear-gradient(135deg, #00e5ff 0%, #7b2ff7 100%)',
  gradientSurface: 'linear-gradient(180deg, #141428 0%, #0a0a12 100%)',
  gradientGlow: 'linear-gradient(135deg, rgba(232,93,155,0.15) 0%, rgba(123,47,247,0.15) 100%)',
} as const;
