/**
 * Whether the visitor has asked their OS or browser for reduced motion. Read at call time, so
 * it picks up a change to the setting made while the page is open; safe to call without a window.
 */
export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
