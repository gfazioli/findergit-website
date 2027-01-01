/**
 * The docs column of the docs engine (`components/shell`: `SiteShell`'s
 * 280px sidebar from Mantine's md, 62em; `DocsPage`'s padding, 1rem on a
 * phone and 2rem from md, its 15rem table of contents and 2rem gap from lg,
 * 75em, the column at most 53.75rem in a 73.75rem page). All of it is rem and
 * em, so it moves with the visitor's default font:
 *
 * - the viewport less 2rem, until that reaches the column's 53.75rem;
 * - 53.75rem, until the sidebar shows at 62em;
 * - the viewport less 21.5rem (the sidebar and the padding), until the table
 *   of contents shows at 75em;
 * - the viewport less 38.5rem (both, the gap and the padding), until the page
 *   reaches its 73.75rem, at 91.25em;
 * - 52.75rem from there.
 *
 * Each stretch ends where the layout switches, with range syntax
 * (`width < 48em`), which excludes the breakpoint itself, so no viewport,
 * however fractional, falls between two. Chrome and Safari read it in `sizes`
 * (measured); a browser that does not skips those clauses and takes the last:
 * more bytes, never a rendering too small. A page with no table of contents,
 * or a collapsed sidebar, draws the column wider than this from 75em: such a
 * picture is fetched a step smaller than its drawn width, never at the
 * wrong ratio.
 */
const STRETCHES: { below?: string; column: string }[] = [
  { below: '55.75em', column: 'calc(100vw - 2rem)' },
  { below: '62em', column: '53.75rem' },
  { below: '75em', column: 'calc(100vw - 21.5rem)' },
  { below: '91.25em', column: 'calc(100vw - 38.5rem)' },
  { column: '52.75rem' },
];

/**
 * `sizes` for a picture drawn at the column's width, or at `width` CSS px when
 * the column is wider: `min()` of the two in each stretch. Chrome and Safari
 * take `min()` in `sizes` (measured); a browser that does not falls back to
 * `100vw`, which fetches more, never a rendering too small.
 */
export function docsSizes(width?: number): string {
  return STRETCHES.map(({ below, column }) => {
    const size = width === undefined ? column : `min(${column}, ${width}px)`;
    return below ? `(width < ${below}) ${size}` : size;
  }).join(', ');
}
