/** Shared horizontal gutters — keep Header and main aligned (incl. iPhone safe areas). */
export const pageGutterSx = {
  width: '100%',
  maxWidth: '100%',
  boxSizing: 'border-box',
  pl: {
    xs: 'max(16px, env(safe-area-inset-left, 0px))',
    sm: 'max(24px, env(safe-area-inset-left, 0px))',
  },
  pr: {
    xs: 'max(16px, env(safe-area-inset-right, 0px))',
    sm: 'max(24px, env(safe-area-inset-right, 0px))',
  },
}