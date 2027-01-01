/**
 * How wide the wide side of a feature row is drawn: 7 of 12 columns of an `xl`
 * Container, where Repo Trust's section, the In action rows and the Raycast
 * section all sit. The whole Container (82.5rem at most, less 1rem a side)
 * under `md`, and from `md` up 7 of its 12 columns less their share of the
 * 3.5rem gap. In rem, as Mantine lays it out (`HERO_SIZES` in Welcome.tsx says
 * why), and switching where `md` does: range syntax excludes 62em itself, as
 * `min-width` includes it.
 */
export const FEATURE_SIZES =
  '(width < 62em) calc(100vw - 2rem), (width < 82.5em) calc((100vw - 2rem) * 7 / 12 - 3.5rem * 5 / 12), 45.5rem';
