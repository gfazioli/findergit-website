import config from '@/config';
import { TutorialPlayer } from './TutorialPlayer';
import { isoDuration } from './tutorials';

const BASE = config.metadata.metadataBase.toString().replace(/\/$/, '');

export interface FilmFigureProps {
  /** The YouTube video id. */
  id: string;
  /** Its title and what it shows, for the VideoObject. */
  title: string;
  summary: string;
  seconds: number;
  /** When it went public, with its offset. */
  published: string;
  /** The poster's path, from the site's root. */
  poster: string;
  /** The Play link's and the player's name. */
  name: string;
  subtitlesBurnedIn?: boolean;
  /** How wide it is drawn, where that is not the docs' column. */
  sizes?: string;
  /**
   * The VideoObject, in the page the film belongs to. A film shown on a second
   * page leaves it out there, so search is told of one page for the film.
   */
  structuredData?: boolean;
  children: React.ReactNode;
}

/** One film of the app's YouTube channel: the poster and its player, the caption (`children`), the VideoObject. */
export function FilmFigure({
  id,
  title,
  summary,
  seconds,
  published,
  poster,
  name,
  subtitlesBurnedIn = false,
  sizes,
  structuredData = true,
  children,
}: FilmFigureProps) {
  // https://developers.google.com/search/docs/appearance/structured-data/video
  const videoObject = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: title,
    description: summary,
    thumbnailUrl: `${BASE}${poster}`,
    uploadDate: published,
    duration: isoDuration(seconds),
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    url: `https://www.youtube.com/watch?v=${id}`,
    inLanguage: 'en',
    publisher: { '@id': `${BASE}/#organization` },
  };

  return (
    <figure className="fg-tutorial">
      <TutorialPlayer
        id={id}
        poster={poster}
        name={name}
        subtitlesBurnedIn={subtitlesBurnedIn}
        sizes={sizes}
      />
      <figcaption>{children}</figcaption>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoObject) }}
        />
      )}
    </figure>
  );
}
