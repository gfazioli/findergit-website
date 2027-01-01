import { FilmFigure } from './FilmFigure';
import { clock, tutorial, TUTORIALS_PLAYLIST, twoDigits } from './tutorials';

interface TutorialProps {
  /** The film's number in the series, as in `tutorials.ts`. */
  n: number;
}

/**
 * One FinderGit Tutorial in a docs page, in the section that covers what it does.
 *
 * A server component: the caption, the link to the series and the VideoObject
 * are in the served HTML, for a crawler and for a reader without scripts. Only
 * the frame is a client component (`TutorialPlayer`), and it loads nothing from
 * YouTube until the reader asks for the film. Its styles are global
 * (`.fg-tutorial` in `app/global.css`): a CSS module reached through
 * `mdx-components.ts` can put one more render-blocking stylesheet on every
 * page.
 */
export function Tutorial({ n }: TutorialProps) {
  const film = tutorial(n);
  const number = twoDigits(film.n);

  return (
    <FilmFigure
      id={film.id}
      title={`${film.title} | FinderGit Tutorial ${number}`}
      summary={film.summary}
      seconds={film.seconds}
      published={film.published}
      poster={`/tutorials/findergit-tutorial-${number}.jpg`}
      name={`FinderGit Tutorial ${number}: ${film.title} (${clock(film.seconds)})`}
      subtitlesBurnedIn={film.subtitlesBurnedIn === true}
    >
      {`FinderGit Tutorial ${number} · ${film.title} · ${clock(film.seconds)} · `}
      <a href={TUTORIALS_PLAYLIST}>All the tutorials</a>
    </FilmFigure>
  );
}
