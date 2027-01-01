import { FilmFigure, type FilmFigureProps } from './FilmFigure';
import { clock } from './tutorials';

const SECONDS = 42;

/**
 * The film of FinderGit for Raycast: no number, as it is not one of the
 * tutorials. Its page is /docs/raycast; the home page's section shows it too,
 * with the width it draws it at and without the VideoObject.
 */
export function RaycastFilm(props: Pick<FilmFigureProps, 'sizes' | 'structuredData'>) {
  return (
    <FilmFigure
      id="wf0_Ieoo5n8"
      title="What waits in your Git repositories | FinderGit for Raycast"
      summary="FinderGit for Raycast lists your Git repositories with the ones that have something to commit, push or pull first: a count in the menu bar, filters, the details of a repository, and a read-only tool for Raycast AI. It needs the free FinderGit app for macOS."
      seconds={SECONDS}
      published="2027-01-01T15:05:02+01:00"
      poster="/tutorials/findergit-raycast.jpg"
      name={`FinderGit for Raycast (${clock(SECONDS)})`}
      {...props}
    >
      {`FinderGit for Raycast · ${clock(SECONDS)}`}
    </FilmFigure>
  );
}
