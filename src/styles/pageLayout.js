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

/**
 * MUI Grid `spacing` uses negative side margins → content shifts right on iPhone Safari.
 * Use zero column gutter on xs/sm; keep row gaps + full gutters from md up.
 */
export function gridSpacing(gap) {
  return {
    rowSpacing: gap,
    columnSpacing: { xs: 0, md: gap },
  }
}

export const mobileSafeGridSx = {
  width: '100%',
  maxWidth: '100%',
}

/** Capacity / scarcity chips — long labels wrap on narrow viewports. */
export const capacityChipSx = {
  fontWeight: 600,
  width: 'fit-content',
  maxWidth: '100%',
  height: 'auto',
  alignSelf: { xs: 'stretch', sm: 'flex-start' },
  '& .MuiChip-label': {
    whiteSpace: 'normal',
    lineHeight: 1.35,
    py: 0.75,
    textAlign: 'left',
  },
}

/** Section card rows — CSS grid avoids MUI Grid negative horizontal margins on mobile. */
export function sectionCardGridSx(columnsMd, gap) {
  return {
    display: 'grid',
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
    gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: `repeat(${columnsMd}, minmax(0, 1fr))` },
    gap,
  }
}