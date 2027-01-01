import type { ComponentProps } from 'react';
import { ImageZoom } from '@/components/docs';
import { docsSizes } from './docs-sizes';

export type DocsImageProps = ComponentProps<typeof ImageZoom>;

/**
 * How wide a picture is drawn when the column is wider: its width in file
 * pixels, one CSS pixel each. The engine's zoomable image gives it no width
 * but `max-width: 100%` (`components/docs/ImageZoom`), so the `width`
 * next/image writes from the import is the width it takes.
 *
 * Not half of it, as on a site whose captures are Retina's two pixels per
 * point. These are not: `FinderGit/scripts/screenshots/shoot.sh` runs the
 * window at 1700x1050 points and resamples every capture to 2000px wide, and
 * every crop by about the same factor: 1700 points of window in 2000 pixels,
 * not 3400. Halved, the sidebar crop (278px) would be drawn at 139, smaller
 * than on the Mac, and the window shots are wider than the column either way.
 * The one docs picture that is 2x, the Recent stars popover (1040x696, drawn
 * at 520x348 points by `FinderGit/scripts/uiprobe/stars.swift`), carries
 * nothing in its name or file that says so, and is drawn as it always was.
 *
 * Only a static import knows its size; anything else is asked for at the
 * column's width.
 */
function drawnWidth(src: DocsImageProps['src']): number | undefined {
  if (typeof src !== 'object') {
    return undefined;
  }
  return 'default' in src ? src.default.width : src.width;
}

/**
 * A docs image: the engine's zoomable image, told how wide it is drawn. Every
 * Markdown image in `content/` comes here (`mdx-components.tsx`), imported by
 * the engine's `remark-static-images` from `public/`.
 *
 * Without `sizes`, next/image offers the srcset as 1x and 2x of the file's own
 * width, and the browser cannot know the column is narrower: the docs' 832px
 * column fetched the 2048px rendering on a laptop, and a phone fetched the
 * 3840px one for a picture drawn 358px wide (measured 2026-09-29, /docs/overview).
 * `docsSizes` follows the column as it was measured, and a picture narrower
 * than the column says its own width.
 */
export function DocsImage(props: DocsImageProps) {
  return <ImageZoom sizes={docsSizes(drawnWidth(props.src))} {...props} />;
}
