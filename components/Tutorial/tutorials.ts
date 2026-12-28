/**
 * The FinderGit Tutorials on the app's YouTube channel, by their number.
 *
 * A docs page shows one with `<Tutorial n={1} />`, in the section that covers
 * what the film does. A film is listed here on the day it goes out, with its
 * page: before `published` it is private, and an embed of it says "Video
 * unavailable". `Tutorial.test.tsx` refuses a page that embeds one whose time
 * has not come, and a page that names a film not listed here fails the build.
 *
 * The series follows the docs' own order, from Getting Started, and a film
 * says its number aloud: the numbers are not the order the films come out in
 * (04 was made first), so the list may have gaps.
 *
 * `title` is the film's title on YouTube without the "| FinderGit Tutorial NN"
 * suffix; `seconds` is the length of the delivered mp4 to a tenth, which
 * YouTube rounds two ways: its player shows 63.4 s as 1:04, its data says 63
 * (checked on a Netfox tutorial, 2026-11-11). So the caption rounds up, as the
 * player the reader is about to start does, and the VideoObject down; the
 * poster is the film's opening card, 1280x720, in `public/tutorials/`.
 */
export interface TutorialFilm {
  n: number;
  /** The YouTube video id. */
  id: string;
  title: string;
  /** What the film shows, for the VideoObject's description. */
  summary: string;
  seconds: number;
  /** When the film went (or goes) public, with its offset. */
  published: string;
  /**
   * The film's words are burned into its picture (01 to 04), so the player
   * unloads YouTube's own captions, which would show them twice. From 05 the
   * picture is clean and the words are a caption track uploaded to YouTube,
   * the film's only subtitles: left out, the player leaves them alone.
   */
  subtitlesBurnedIn?: true;
}

/**
 * Where the series is: the FinderGit Tutorials playlist, in the films' own order.
 * The id is whole: this channel's playlist ids are 13 characters, not the usual 34.
 */
export const TUTORIALS_PLAYLIST = 'https://www.youtube.com/playlist?list=PLJUGERD4xMGs';

export const TUTORIALS: TutorialFilm[] = [
  {
    n: 1,
    id: 'xv-upkW-cBk',
    title: 'Add all your Git repositories at once',
    summary:
      'FinderGit starts empty. In this first FinderGit tutorial, add the folder where your projects live as a root folder, see every Git repository inside it with its branch and its status, and open All Repositories for the whole list.',
    seconds: 54.9,
    published: '2026-11-11T17:22:47+01:00',
    subtitlesBurnedIn: true,
  },
  {
    n: 2,
    id: '1ekkw84qgE0',
    title: 'Read your Git repository list at a glance',
    summary:
      'All Repositories is where FinderGit opens: every repository you track, one row each. In this tutorial, read a row column by column (branch, status, what is ahead and behind, files and size), sort the list by a column, and find the totals in the bar at the bottom.',
    seconds: 68.4,
    published: '2026-11-13T08:33:04+01:00',
    subtitlesBurnedIn: true,
  },
  {
    n: 3,
    id: 'bCEKqCdqM6k',
    title: 'Find what needs attention',
    summary:
      "FinderGit already knows the state of every repository you track. In this tutorial, use the sidebar's Smart Views (Changes, Behind, Ahead, Diverged, and Dirty and Clean, now called Needs Attention and Up to Date) to list the repositories that need you, and its Filters to group them by where their origin remote points.",
    seconds: 84.7,
    published: '2026-11-17T17:00:00+01:00',
    subtitlesBurnedIn: true,
  },
  {
    n: 4,
    id: 'gkZeXke9No4',
    title: 'Pull all your Git repositories at once',
    summary:
      'After a few days away, some of your repositories have fallen behind their remotes. In this FinderGit tutorial, open the Behind view and pull them all in one click, and see why a diverged repository is left for you to decide.',
    seconds: 63.7,
    published: '2026-12-04T12:49:02+01:00',
    subtitlesBurnedIn: true,
  },
  {
    n: 5,
    id: 'u-UkoAWShT4',
    title: "Browse your Git repository's files",
    summary:
      'The repository list says how many files changed; the file browser shows which. In this FinderGit tutorial, open a repository from the list, read the orange dot on a folder and the Git status code on a file, step inside a folder, and filter a folder by name.',
    seconds: 70.9,
    published: '2026-12-04T12:52:56+01:00',
  },
  {
    n: 6,
    id: '83Nnjggowxc',
    title: "Read your Git repository's commits and branches",
    summary:
      "One click on a repository opens its detail panel beside the list. In this FinderGit tutorial, widen the panel, read the header and the overview's cards, open Commits for the history and the files a commit changed, and open Branches for the current, local and remote branches.",
    seconds: 83.3,
    published: '2026-12-08T08:43:40+01:00',
  },
  {
    n: 7,
    id: 'BKRiKNT0vJo',
    title: 'Read a Git diff: see what changed in a file',
    summary:
      "Click a changed file and FinderGit opens its diff under the list. In this FinderGit tutorial, read a change of one line, then a longer one in two parts of a file, then a file that's new, and open a file from a commit in a window of its own.",
    seconds: 82.8,
    published: '2026-12-26T17:41:33+01:00',
  },
  {
    n: 8,
    id: 'uGinVk26d4Y',
    title: 'Open FinderGit from the terminal',
    summary:
      'FinderGit has a command for your terminal. In this FinderGit tutorial, install it from Settings, open the folder you are in with findergit and a dot, and see its uncommitted changes with findergit changes. Then install the Agent Skill: when your coding agent finishes a task that changed files, it offers to open them in FinderGit, and waits for your yes.',
    seconds: 79.7,
    published: '2026-12-27T15:58:18+01:00',
  },
];

/** The film numbered `n`; a number with no film is a typo in a page, or a film not out yet, and fails the build. */
export function tutorial(n: number): TutorialFilm {
  const film = TUTORIALS.find((t) => t.n === n);
  if (!film) {
    throw new Error(`No FinderGit tutorial numbered ${n}`);
  }
  return film;
}

/** `01`, as the films and their posters are numbered. */
export const twoDigits = (n: number) => String(n).padStart(2, '0');

/** `1:04` for 63.4 s, as YouTube's player writes a length: rounded up. */
export const clock = (seconds: number) => {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/** `PT1M3S` for 63.4 s, as schema.org wants a length and YouTube's data gives it: rounded down. */
export const isoDuration = (seconds: number) => {
  const whole = Math.floor(seconds);
  return `PT${Math.floor(whole / 60)}M${whole % 60}S`;
};
