'use client';

import { type CSSProperties, useEffect, useId, useRef, useState } from 'react';
import NextImage from 'next/image';
import Link from 'next/link';
import { TextAnimate } from '@gfazioli/mantine-text-animate';
import {
  IconDownload,
  IconGitBranch,
  IconEye,
  IconSearch,
  IconColumns3,
  IconArrowRight,
  IconCode,
  IconMarkdown,
  IconBolt,
  IconSparkles,
  IconGitCompare,
  IconDatabase,
  IconShieldHalfFilled,
  IconLayoutGrid,
  IconUserCircle,
  IconStar,
  IconLanguage,
  IconGitMerge,
  IconLayoutColumns,
  IconBrush,
  IconBrain,
} from '@tabler/icons-react';
import {
  Box,
  Button,
  Container,
  Grid,
  Group,
  Image,
  Modal,
  Paper,
  UnstyledButton,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Badge,
  Center,
  VisuallyHidden,
} from '@mantine/core';
import { useDocumentVisibility } from '@mantine/hooks';
import config from '@/config';
import { DirectoryBadges } from '@/components/DirectoryBadges/DirectoryBadges';
import { DiscordCallToAction } from '@/components/Discord/DiscordCallToAction';
import { ShareButtons } from '@/components/ShareButtons/ShareButtons';
import { ReleaseCadence } from '@/components/ReleaseCadence/ReleaseCadence';
import {
  fallbackReleaseCadence,
  type ReleaseCadence as Cadence,
} from '@/components/ReleaseCadence/release-cadence';
import { FAQ } from '../FAQ/FAQ';
import { ProblemSection } from '../ProblemSection/ProblemSection';
import { SolutionSection } from '../SolutionSection/SolutionSection';
import { DiffViewerSection } from '../DiffViewerSection/DiffViewerSection';
import { AICommitSection } from '../AICommitSection/AICommitSection';
import { BuiltForMacSection } from '../BuiltForMacSection/BuiltForMacSection';
import { Reveal, revealItem, revealScope, type RevealVariant } from '@/components/Motion/Reveal';
import { useReveal } from '@/components/Motion/useReveal';
import { CarouselGuide } from '@/components/Mascot/CarouselGuide';
import { clearCarousel, publishCarousel } from '@/components/Mascot/carousel';
import { ScrollGuide, type Tip } from '@/components/Mascot/ScrollGuide';
import { isRecent } from './recent';
import classes from './Welcome.module.css';

/**
 * Single feature row: a large screenshot with copy on the opposite side. The
 * "In action" showcase alternates them left/right per row to give the section
 * vertical rhythm; Repo Trust's section is one row on its own (`section`).
 * Mobile collapses both columns into a stack with the screenshot always on
 * top, regardless of `reverse` — copy second is the natural reading order on
 * a phone.
 */
function FeatureRow({
  icon: Icon,
  iconColor,
  title,
  description,
  image,
  imageAlt,
  href,
  reverse = false,
  section,
}: {
  icon: typeof IconMarkdown;
  iconColor: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Optional "Learn more" link to the feature's docs page. */
  href?: string;
  /** When true, copy is on the left and screenshot on the right at md+. */
  reverse?: boolean;
  /**
   * The row is a section of its own: the eyebrow sits beside the icon, and
   * the title is the section's h2 (a row inside a section is its h3), with
   * the id the section's `aria-labelledby` names. A centred header above the
   * row would say the title twice.
   */
  section?: { eyebrow: string; titleId: string };
}) {
  // Every row sits on the night ground (the site is dark only), so the copy
  // is forced to light colours — white title, gray-4 description — rather
  // than the theme-default near-black.
  const icon = (
    <ThemeIcon size={44} radius="md" variant="light" color={iconColor}>
      <Icon size={24} />
    </ThemeIcon>
  );
  const copyCol = (
    <Stack gap="md" justify="center" h="100%">
      {section ? (
        <Group gap="sm">
          {icon}
          <Text size="sm" fw={700} tt="uppercase" style={{ letterSpacing: 3 }} c="findergit.3">
            {section.eyebrow}
          </Text>
        </Group>
      ) : (
        icon
      )}
      <Title
        id={section?.titleId}
        order={section ? 2 : 3}
        fz={section ? { base: 28, sm: 36 } : { base: 24, sm: 30 }}
        fw={800}
        lh={1.15}
        c="white"
      >
        {title}
      </Title>
      <Text c="gray.4" size="md" lh={1.65}>
        {description}
      </Text>
      {href && (
        <Button
          component={Link}
          href={href}
          variant="subtle"
          color="gray"
          size="compact-md"
          rightSection={<IconArrowRight size={16} />}
          w="fit-content"
          px={0}
          c="white"
        >
          {/* The words a crawler and the link-text audit read are the link's */}
          {/* own: an aria-label is invisible to both, and six "Learn more"   */}
          {/* links failed the audit (2026-09-29).                              */}
          Learn more<VisuallyHidden> about {title}</VisuallyHidden>
        </Button>
      )}
    </Stack>
  );

  // No Paper / border / radius wrapper: each screenshot already carries
  // its own macOS Tahoe-rounded window chrome inside the bitmap, so any
  // outer border just shrinks the perceived size and clashes with the
  // real chrome. `ZoomableScreenshot` uses `filter: drop-shadow` for
  // elevation (follows the alpha channel of the PNG instead of the
  // rectangular bounding box) and adds click-to-zoom so the user can
  // read the small text without us blowing up the image inline.
  const imageCol = <ZoomableScreenshot src={image} alt={imageAlt} sizes={FEATURE_SIZES} />;

  // Each column is a reveal of its own, as lancetta.app's hero frames are: the
  // screenshot comes in from the side it sits on, the copy rises. When the row
  // was one reveal, a phone (one column there, the copy under the screenshot)
  // fired it with the copy 218-228px below the fold, scrolling at 750px/s, so
  // the copy began to rise before it was on screen; at 1440x900 it was 6-45px
  // below.
  // Side by side the screenshot is the taller column, so it still goes first,
  // and the copy's 160 ms keeps it a beat behind.
  const shotReveal = useReveal<HTMLDivElement>();
  const copyReveal = useReveal<HTMLDivElement>();
  const shot = ownReveal(shotReveal, reverse ? 'right' : 'left');
  const copy = ownReveal(copyReveal, 'rise', 160);

  // 7/5 split: the screenshot gets the dominant side (~58% of the row)
  // so detail like file names, branch labels and diff lines actually
  // becomes legible; the copy still has comfortable measure for the
  // headline + paragraph.
  // `Grid.Col.order` lets us alternate desktop side without breaking the
  // mobile reading order — image always stays on top in the stacked view.
  return (
    <Grid gap={{ base: 32, md: 56 }} align="center">
      <Grid.Col
        ref={shotReveal.ref}
        span={{ base: 12, md: 7 }}
        order={{ base: 1, md: reverse ? 2 : 1 }}
        {...shot}
      >
        {imageCol}
      </Grid.Col>
      <Grid.Col
        ref={copyReveal.ref}
        span={{ base: 12, md: 5 }}
        order={{ base: 2, md: reverse ? 1 : 2 }}
        {...copy}
      >
        {copyCol}
      </Grid.Col>
    </Grid>
  );
}

/**
 * The props that make an element its own scope and its own item, as `Reveal`
 * does with a wrapper: for a component that takes them itself, like a
 * `Grid.Col`, where a wrapper div would be one more box in the layout.
 */
function ownReveal(
  reveal: { armed: boolean; revealed: boolean },
  variant: RevealVariant,
  delay = 0
) {
  const scope = revealScope(reveal);
  const item = revealItem(variant, delay);
  return {
    className: `${scope.className} ${item.className}`,
    'data-armed': scope['data-armed'],
    'data-revealed': scope['data-revealed'],
    'data-reveal': item['data-reveal'],
    style: item.style,
  };
}

/**
 * Every screenshot on this page, the hero's and the feature rows', is a
 * 2000x1282 PNG (`FinderGit/scripts/screenshots/shoot.sh` delivers them at
 * that size). All of them go through next/image, which serves each at the
 * width it is drawn, as AVIF or WebP: drawn as plain <img>s, production sent
 * the PNGs themselves, the hero's 150-277 KB each, and Lighthouse counted
 * 964 KiB to save on this page (2026-10-11).
 */
const SHOT_WIDTH = 2000;
const SHOT_HEIGHT = 1282;

/**
 * How wide the hero stage is drawn: the `lg` Container, 71.25rem at most, less
 * its 1rem of padding a side (1140 and 16px at a 16px font). In rem, as
 * Mantine lays it out: in px, a visitor whose default font is 20px got 1108
 * asked for a hero drawn 1357px wide (measured, found in review 2026-10-11).
 */
const HERO_SIZES = '(width < 71.25em) calc(100vw - 2rem), 69.25rem';

/**
 * How wide a feature row's screenshot is drawn (Repo Trust's section and the
 * In action rows both sit in an `xl` Container): the whole Container (82.5rem
 * at most, less 1rem a side) under `md`, and from `md` up 7 of its 12 columns
 * less their share of the 3.5rem gap. In rem, like `HERO_SIZES`, and switching
 * where `md` does: range syntax excludes 62em itself, as `min-width` includes it.
 */
const FEATURE_SIZES =
  '(width < 62em) calc(100vw - 2rem), (width < 82.5em) calc((100vw - 2rem) * 7 / 12 - 3.5rem * 5 / 12), 45.5rem';

/**
 * Fullscreen image lightbox shared by `ZoomableScreenshot` and the hero
 * carousel: a transparent fullScreen Modal that centres the image at
 * 95vw/95vh (`object-fit: contain`) on a near-black backdrop, closing on
 * backdrop click, the system close button, and Escape (Mantine default).
 *
 * The enlarged view is the PNG itself, not next/image: it is for reading the
 * small text, it is fetched only on a click, and its `width: auto` draws the
 * file at its natural size. Through next/image with `sizes="100vw"`, a Retina
 * laptop asked for the 3840w candidate, got the 2000px file (next/image never
 * enlarges) and drew it at 2000 / (3840 / 1440), about 750px, smaller than
 * the thumbnail it enlarges (found in review, 2026-10-11).
 */
function FullscreenImageModal({
  opened,
  onClose,
  src,
  alt,
}: {
  opened: boolean;
  onClose: () => void;
  src: string;
  alt: string;
}) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      fullScreen
      withCloseButton
      padding={0}
      radius={0}
      transitionProps={{ transition: 'fade', duration: 180 }}
      // On the element with role="dialog": a plain `aria-label` lands on the
      // modal's root <div>, where it names nothing.
      attributes={{ content: { 'aria-label': 'Enlarged screenshot' } }}
      // An icon alone names nothing, and the focus lands on it as it opens.
      closeButtonProps={{ 'aria-label': 'Close' }}
      styles={{
        content: { backgroundColor: 'transparent', boxShadow: 'none' },
        body: {
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(0, 0, 0, 0.92)',
          minHeight: '100vh',
        },
        header: {
          position: 'absolute',
          top: 16,
          right: 16,
          background: 'transparent',
          zIndex: 10,
          padding: 0,
          minHeight: 0,
        },
        close: { color: 'white' },
      }}
    >
      <Image
        src={src}
        alt={alt}
        onClick={onClose}
        style={{
          maxWidth: '95vw',
          maxHeight: '95vh',
          width: 'auto',
          height: 'auto',
          cursor: 'zoom-out',
          objectFit: 'contain',
        }}
      />
    </Modal>
  );
}

/**
 * Click-to-zoom screenshot. The thumbnail uses a `drop-shadow` filter so
 * the soft halo follows the rounded macOS chrome already baked into each
 * PNG's alpha channel; clicking opens a fullscreen Modal where the same
 * image renders constrained to 95vw/95vh with `object-fit: contain` so
 * landscape and portrait shots both fit. The Modal closes on backdrop
 * click, on the system close button, and on Escape (Mantine default).
 */
function ZoomableScreenshot({
  src,
  alt,
  sizes,
  shadowOpacity = 0.55,
}: {
  src: string;
  alt: string;
  /** How wide the thumbnail is drawn, for next/image to pick its width. */
  sizes: string;
  /** 0..1, drop-shadow alpha. The hero sits on a coloured wallpaper
   *  background, so a stronger shadow (higher alpha) reads better there
   *  — the dark feature-row backdrop tolerates a softer one. */
  shadowOpacity?: number;
}) {
  const [opened, setOpened] = useState(false);

  return (
    <>
      {/* `UnstyledButton` gives the thumbnail real button semantics — */}
      {/* keyboard focusability, Enter/Space activation, ARIA role —    */}
      {/* without imposing any visual chrome of its own. Plain `onClick`*/}
      {/* on the `Image` would not be reachable without a mouse.        */}
      <UnstyledButton
        onClick={() => setOpened(true)}
        aria-label={`Open enlarged screenshot: ${alt}`}
        style={{ display: 'block', width: '100%', cursor: 'zoom-in' }}
      >
        {/* Every one of these is below the fold. Without `loading="lazy"`   */}
        {/* React preloads each <img> at the top of the document, and these   */}
        {/* 2000px PNGs competed with the hero for the first second on a phone */}
        {/* (Lighthouse mobile LCP 5.9 s, 2026-09-29). The dimensions hold the */}
        {/* place while it loads, so arriving late moves nothing.             */}
        <Image
          component={NextImage}
          src={src}
          alt={alt}
          display="block"
          loading="lazy"
          decoding="async"
          width={SHOT_WIDTH}
          height={SHOT_HEIGHT}
          sizes={sizes}
          style={{
            width: '100%',
            height: 'auto',
            filter: `drop-shadow(0 30px 60px rgba(0, 0, 0, ${shadowOpacity}))`,
          }}
        />
      </UnstyledButton>
      <FullscreenImageModal opened={opened} onClose={() => setOpened(false)} src={src} alt={alt} />
    </>
  );
}

interface HeroShot {
  src: string;
  alt: string;
  /** What the mascot says while this shot is on screen (`CarouselGuide`). */
  caption: string;
}

/**
 * Hero carousel: cross-fades through several screenshots on a timer, with
 * clickable dots to jump between them. Auto-advance pauses on hover, over the
 * picture or over the mascot that narrates it. The active shot keeps the
 * click-to-zoom affordance (opens a fullscreen Modal, same as
 * `ZoomableScreenshot`). Built without a carousel dependency — a stack of
 * absolutely-positioned images whose opacity we cross-fade.
 */
function HeroCarousel({ shots }: { shots: HeroShot[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  // How far into the stack the images exist: the shot on screen and the next
  // one. The others are hidden at load and used to be downloaded anyway, about
  // 600 KB a visitor who leaves in five seconds never sees (2026-09-29 audit);
  // now each arrives one turn before its own, and a dot that jumps ahead makes
  // its shot at once.
  const [warm, setWarm] = useState(1);
  useEffect(() => {
    setWarm((w) => Math.max(w, index + 1));
  }, [index]);

  // Off screen, or in a tab in the background, it holds its shot. A turn
  // nobody sees still re-rendered the carousel, told the mascot in the corner
  // its new caption, and cross-faded two screenshots and the dots, every five
  // seconds for as long as the page stayed open (2026-10-13 audit). Back in
  // view, the shot it holds gets its full five seconds. Where nothing can say
  // whether it is on screen, it turns as it always did. The tab is asked
  // separately: an observer reports nothing while the tab is hidden.
  const visibility = useDocumentVisibility();
  const root = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver((entries) => {
      setOnScreen(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A timeout keyed on the shot rather than an interval: every change of shot,
  // by the timer, a dot or the mascot, gets its full five seconds. An interval
  // kept its own beat, so a shot picked by hand could turn a moment later.
  useEffect(() => {
    if (paused || held || zoomed || !onScreen || visibility === 'hidden' || shots.length < 2) {
      return;
    }
    const id = setTimeout(() => {
      setIndex((i) => (i + 1) % shots.length);
    }, 5000);
    return () => clearTimeout(id);
  }, [index, paused, held, zoomed, onScreen, visibility, shots.length]);

  const active = shots[index];

  // What is on screen, for the mascot in the corner, which narrates the
  // carousel where there is no room beside the dots (`ScrollGuide`).
  useEffect(() => {
    publishCarousel({
      caption: active.caption,
      index,
      next: () => setIndex((i) => (i + 1) % shots.length),
    });
  }, [active.caption, index, shots.length]);
  useEffect(() => clearCarousel, []);

  return (
    <Box ref={root}>
      {/* Fixed-ratio stage so the fade doesn't jolt the layout when shots
          differ slightly in height; each shot is contained within it. The
          ratio is the shots' own (all 2000x1282): at 16/13 every one was
          letterboxed, about 95px of empty stage above and below it at
          desktop width, which read as a gap on both sides of the window. */}
      <UnstyledButton
        onClick={() => setZoomed(true)}
        aria-label={`Open enlarged screenshot: ${active.alt}`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{ display: 'block', width: '100%', cursor: 'zoom-in' }}
      >
        <Box
          pos="relative"
          style={{ width: '100%', aspectRatio: `${SHOT_WIDTH} / ${SHOT_HEIGHT}` }}
        >
          {shots.map((shot, i) =>
            i > warm ? null : (
              <Image
                key={shot.src}
                component={NextImage}
                src={shot.src}
                alt={shot.alt}
                width={SHOT_WIDTH}
                height={SHOT_HEIGHT}
                sizes={HERO_SIZES}
                // Only the first is on screen at load; the next one, made a turn
                // ahead (`warm`), must not compete with it.
                //
                // The first is eager, so the preload React writes for it (it
                // does for every server-rendered <img> not lazy and not `low`)
                // now carries the srcset and `sizes`, and fetches the width the
                // stage is drawn at. The rest are lazy: the second is the only
                // other one the server renders, and `low` already kept it out of
                // the preloads; the others are made on the client a turn ahead,
                // and fetched once the stage is near the screen.
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'low'}
                decoding="async"
                aria-hidden={i !== index}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  opacity: i === index ? 1 : 0,
                  transition: 'opacity 800ms ease',
                  pointerEvents: 'none',
                  filter: 'drop-shadow(0 30px 60px rgba(0, 0, 0, 0.7))',
                }}
              />
            )
          )}
        </Box>
      </UnstyledButton>

      {/* Dots, and the mascot that stands beside them */}
      <Box pos="relative" mt="lg" mb={56}>
        <Center>
          <Group gap={10}>
            {shots.map((shot, i) => (
              <UnstyledButton
                key={shot.src}
                onClick={() => setIndex(i)}
                aria-label={`Show screenshot ${i + 1} of ${shots.length}: ${shot.alt}`}
                aria-current={i === index}
                style={{
                  width: i === index ? 26 : 9,
                  height: 9,
                  borderRadius: 999,
                  backgroundColor:
                    i === index
                      ? 'var(--mantine-color-findergit-5)'
                      : 'var(--mantine-color-gray-5)',
                  opacity: i === index ? 1 : 0.5,
                  transition: 'width 250ms ease, opacity 250ms ease, background-color 250ms ease',
                }}
              />
            ))}
          </Group>
        </Center>
        <CarouselGuide
          caption={active.caption}
          index={index}
          onNext={() => setIndex((i) => (i + 1) % shots.length)}
          onHold={setHeld}
        />
      </Box>

      <FullscreenImageModal
        opened={zoomed}
        onClose={() => setZoomed(false)}
        src={active.src}
        alt={active.alt}
      />
    </Box>
  );
}

// The hero rotation — the dashboards in the sidebar's order, then the
// Repository List; the file browser anchors.
const heroShots: HeroShot[] = [
  {
    src: '/screenshot-hero-overview.png',
    alt: 'FinderGit Overview — an at-a-glance dashboard across every repository',
    caption: 'The Overview: every repository’s state on one dashboard.',
  },
  {
    src: '/screenshot-hero-account.png',
    alt: 'FinderGit Account — your GitHub profile and contributions at a glance',
    caption: 'Your GitHub account: stars, followers and a year of contributions.',
  },
  {
    src: '/screenshot-hero-cleaning.png',
    alt: 'FinderGit Cleaning — the node_modules, build output and caches your tools can rebuild, by kind',
    caption: 'Cleaning: the space your developer tools can rebuild, found and freed.',
  },
  {
    src: '/screenshot-hero-agents.png',
    alt: 'FinderGit Agents — the CLAUDE.md, AGENTS.md, rules and skills your coding agents read before they start, what each costs, and the fixes',
    caption: 'Agents: every file your coding agents read before they start, and what it costs.',
  },
  {
    src: '/screenshot-portfolio.png',
    alt: 'FinderGit — every repository at a glance in the flat Repository List',
    caption: 'All your repositories in one table: branch, status, files and size.',
  },
  {
    src: '/screenshot-hero-browser.png',
    alt: 'FinderGit — a Git-aware file browser for macOS',
    caption: 'The file browser: every repo folder with its branch, status, issues and stars.',
  },
];

/**
 * What the mascot in the corner gives as a tip (`ScrollGuide`): the feature
 * cards below, as the grid words them, so it says nothing the page does not.
 * Only those short enough to read in its bubble; the three longest cards say
 * more than one breath's worth.
 */
const TIP_MAX_CHARS = 160;

interface Feature {
  icon: typeof IconMarkdown;
  title: string;
  description: string;
  color: string;
  href: string;
  /** The release that introduced the feature. Drives the "New" badge through
   *  `isRecent`, so the sticker comes off by itself instead of staying on for
   *  25 releases, which is what happened to the four that carried it. */
  since?: string;
  /** A raster icon in place of a Tabler glyph: a third-party app's own icon,
   *  which no glyph set carries. */
  image?: string;
}

const features: Feature[] = [
  {
    icon: IconGitMerge,
    title: 'Branch Management',
    description:
      'Create a branch from the branch menu, then rename, merge, rebase or delete it from the Branches card. The rebase confirmation says the part nothing on screen would suggest — Git checks out the branch it rebases — before you agree to it.',
    color: 'lime',
    href: '/docs/git-actions#managing-branches',
    since: '0.38.0',
  },
  {
    icon: IconLayoutColumns,
    image: '/kaleidoscope-icon.png',
    title: 'Open in Kaleidoscope',
    description:
      'Send any file’s diff to Kaleidoscope — the committed version against your working copy, binaries intact. Nothing to set up: the button appears when Kaleidoscope is installed.',
    color: 'orange',
    href: '/docs/diff-viewer#open-in-kaleidoscope',
    since: '0.38.0',
  },
  {
    icon: IconLanguage,
    title: 'Speaks Your Language',
    description:
      '🇬🇧 🇮🇹 🇫🇷 🇩🇪 🇪🇸 — fully localized into English, Italian, French, German, and Spanish. FinderGit follows your Mac’s system language automatically.',
    color: 'grape',
    href: '/docs/getting-started#language',
    since: '0.18.0',
  },
  {
    icon: IconLayoutGrid,
    title: 'Overview Dashboard',
    description:
      'Your whole workspace at a glance \u2014 what needs attention, what is up to date, disk usage and stars, across every repository.',
    color: 'blue',
    href: '/docs/overview',
    since: '0.13.0',
  },
  {
    icon: IconUserCircle,
    title: 'GitHub Account',
    description:
      'Your profile, stat tiles, top repos, languages, and a full year of contributions \u2014 as a heatmap or a line graph \u2014 without leaving the app.',
    color: 'cyan',
    href: '/docs/account',
    since: '0.13.0',
  },
  {
    icon: IconSparkles,
    title: 'Profile Card',
    description:
      'Your GitHub profile on one card, in seventeen looks \u2014 a 1970s green-screen monitor among them, Halloween and Christmas in season \u2014 saved as an image or a PDF, copied, or shared in a click.',
    color: 'violet',
    href: '/docs/profile-card',
    since: '0.52.0',
  },
  {
    icon: IconBrush,
    title: 'Cleaning',
    description:
      'Find the node_modules, build output and tool caches your projects can rebuild on their own, and free the space in one go.',
    color: 'teal',
    href: '/docs/cleaning',
    since: '0.44.0',
  },
  {
    icon: IconBrain,
    title: 'Agents',
    description:
      'Every file your coding agents read before the first prompt — CLAUDE.md, AGENTS.md, rules, skills — what each costs, and the fixes it needs.',
    color: 'pink',
    href: '/docs/agents',
    since: '0.50.0',
  },
  {
    icon: IconStar,
    title: 'New-Star Alerts',
    description:
      'Know the moment one of your repositories earns a star \u2014 named, with a marker on the Stars card and optional desktop notifications.',
    color: 'yellow',
    href: '/docs/account#new-star-notifications',
    since: '0.13.0',
  },
  {
    icon: IconGitBranch,
    title: 'Live Git Status',
    description:
      'Branch, changed files, commits to push or pull \u2014 one color per state, updated in real time.',
    color: 'green',
    href: '/docs/file-browser#git-indicators',
  },
  {
    icon: IconColumns3,
    title: 'Sortable Columns',
    description: 'Browse files in an outline table sorted by branch, status, stars, size, or date.',
    color: 'blue',
    href: '/docs/file-browser#sorting',
  },
  {
    icon: IconEye,
    title: 'Inline Diff Viewer',
    description: 'Click any modified file to see a colored diff with line numbers.',
    color: 'orange',
    href: '/docs/diff-viewer',
  },
  {
    icon: IconBolt,
    title: 'Git Actions',
    description:
      'Stage, commit, push, pull, fetch and stash — and reconcile a diverged branch with merge or rebase — without leaving the app.',
    color: 'violet',
    href: '/docs/git-actions',
  },
  {
    icon: IconSearch,
    title: 'Search & Filter',
    description: 'Filter by name instantly or toggle "Git Only" to show just your repositories.',
    color: 'cyan',
    href: '/docs/file-browser#search-and-filter',
  },
  {
    icon: IconCode,
    title: 'Quick Look',
    description:
      'Press Space to preview any file in-window — syntax-highlighted code, rendered Markdown, images, PDFs and media.',
    color: 'grape',
    href: '/docs/file-browser#quick-look',
  },
  {
    icon: IconShieldHalfFilled,
    title: 'Repo Trust',
    description:
      'Catch the obfuscated dropper behind supply-chain worms like Shai-Hulud / Miasma — across your branches — plus the hooks that auto-run a repo, with an alert when they change after a pull.',
    color: 'indigo',
    href: '/docs/repo-trust',
  },
  {
    icon: IconDatabase,
    title: 'Repo Maintenance',
    description: 'See how much disk space each repo eats, then reclaim it with one-click cleanup.',
    color: 'teal',
    href: '/docs/repo-maintenance',
  },
  {
    icon: IconSparkles,
    title: 'AI Commit Messages',
    description:
      'Generate a properly-formatted commit message from your staged diff in a click — free, no API key.',
    color: 'pink',
    href: '/docs/ai-commit-messages',
  },
];

const tips: Tip[] = features
  .filter((feature) => feature.description.length <= TIP_MAX_CHARS)
  .map(({ title, description }) => ({ title, description }));

/**
 * `cadence` is fetched on the server in `app/page.tsx` so the release count
 * and date ship inside the initial HTML. It defaults to the config-derived
 * fallback, which keeps the strip rendering in Storybook, in tests, and on
 * any path that mounts the hero without the server fetch.
 */
export function Welcome({ cadence = fallbackReleaseCadence() }: { cadence?: Cadence }) {
  // The two sections of feature rows are named by their titles: a row's
  // screenshot comes before its copy in the DOM, so its heading alone would
  // leave the screenshot under the heading above.
  const trustTitle = useId();
  const inActionTitle = useId();
  return (
    <>
      {/* ─── Hero ─── */}
      <Box
        pos="relative"
        className={`fg-home ${classes.heroGround}`}
        style={{ overflow: 'hidden' }}
      >
        <Container size="lg" pos="relative" style={{ zIndex: 1 }}>
          {/* pb is half the top: the carousel below adds its own 32px and the
              shots carry their window shadow, so 80 read as a hole. */}
          <Stack align="center" gap="xl" pt={80} pb={40} className={classes.night}>
            <Badge
              size="lg"
              variant="filled"
              style={{
                // Solid filled badge plus a soft brand-tinted shadow so it
                // reads as elevated against the hero's wash.
                boxShadow: '0 8px 22px -8px rgba(47, 115, 204, 0.55)',
              }}
            >
              Free for macOS 15+
            </Badge>

            {/* Through next/image, which serves it as WebP at the size it is  */}
            {/* drawn: the 512px PNG was 271 KB, the largest paint on a phone, */}
            {/* and so the page's LCP (2026-09-29). Eager and high priority:   */}
            {/* next/image is lazy by default, and `priority` is deprecated in */}
            {/* Next 16 in favour of exactly these two.                         */}
            <Image
              component={NextImage}
              src="/icon-512x512.png"
              alt="FinderGit"
              width={512}
              height={512}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 48em) 112px, (max-width: 62em) 144px, 168px"
              w={{ base: 112, sm: 144, md: 168 }}
              h={{ base: 112, sm: 144, md: 168 }}
              style={{
                // `filter: drop-shadow` (not box-shadow) follows the PNG's
                // alpha channel, so the shadow traces the icon's actual
                // rounded macOS-app-icon silhouette instead of the square
                // <img> bounding box. Two layered drops give depth without
                // the "rectangular halo behind a rounded shape" artifact.
                // The glow is the icon's own sky, the shadow under it the
                // night's: a blue halo on a navy page reads as light, not
                // as a drop shadow.
                filter:
                  'drop-shadow(0 18px 30px rgba(125, 195, 235, 0.3)) drop-shadow(0 6px 12px rgba(0, 0, 0, 0.35))',
              }}
            />

            {/*
              HERO COPY — two A/B variants. Variant A (control / at-a-glance) is
              LIVE below; Variant B (problem-first) is kept here as a commented
              alternative so we can swap and compare.

              ── Variant B (problem-first) ──
              Headline: Your repos look like any other folder.{' '}
                        <gradient>FinderGit makes Git visible.</gradient>
              Subhead:  Branch, status, unpushed commits, and diffs for every
                        repository — at a glance, in one native macOS window.
            */}
            <Title maw="90vw" mx="auto" className={classes.title} ta="center">
              Every Git repo. One window.{' '}
              <TextAnimate
                animate="in"
                by="character"
                inherit
                variant="gradient"
                component="span"
                segmentDelay={0.12}
                duration={1.5}
                animation="scale"
                animateProps={{ scaleAmount: 2 }}
                gradient={{ from: 'var(--fg-sky)', to: 'var(--fg-lilac)' }}
              >
                Always live.
              </TextAnimate>
            </Title>

            {/* Three lines at 1280 and 1440 wide: the Repo Trust sentence was a
                fourth until the first one gave up its repeats (measured in the
                browser, findergit-website#159). "Before you open it", never
                "before it runs": Repo Trust shows the surface for you to review,
                it cannot stop an editor that opens the clone first. */}
            <Text c="dimmed" ta="center" size="lg" maw={620} mx="auto">
              FinderGit is a native macOS file browser that shows branch, status and diffs for all
              your repos at a glance — and lets you commit, push and branch right there. It also
              shows what a fresh clone can run on its own, before you open it.
            </Text>

            <Group justify="center" mt="md">
              <Button
                href="/download"
                component="a"
                leftSection={<IconDownload size={18} />}
                size="lg"
                radius="xl"
                px={32}
              >
                Download for macOS
              </Button>
              <Button
                href="/docs"
                component="a"
                rightSection={<IconArrowRight size={16} />}
                variant="subtle"
                size="lg"
              >
                See what it does
              </Button>
            </Group>

            <Stack gap="sm" align="center" mt={8}>
              <Text c="dimmed" ta="center" size="sm">
                {/*
                  One interpolated string rather than JSX text, because the
                  JSX version of this line shipped as "v0.28.0· macOS 15+":
                  in a text chunk spanning more than one line, the space
                  between an interpolation and a following HTML ENTITY is
                  dropped. Measured on the live site and reproduced in a
                  probe route - a plain character in the same position keeps
                  its space, and so does the entity while the chunk fits on
                  one line, so it takes both the entity and the wrap.

                  Fixing it with an explicit {' '} does not hold: oxfmt
                  removes it and rejoins the lines, which is why the defect
                  survived on the homepage. A template literal puts the
                  separators inside a string, where neither the formatter
                  nor the JSX whitespace rules can reach them.
                */}
                {`Free · v${config.app.version} · macOS 15+ · Universal (Apple Silicon + Intel) · Signed & notarized`}
              </Text>
              {/*
                Replaces a bare "Release notes" anchor that used to sit here.
                The strip links to the same page, and two links to it 30px
                apart was the only thing the old anchor added.
              */}
              <ReleaseCadence cadence={cadence} />
            </Stack>

            <DirectoryBadges placement="hero" mt="sm" />
            <Group justify="center" mt="sm">
              <ShareButtons />
            </Group>
          </Stack>

          {/* ─── Screenshot carousel ─── */}
          {/* It rises as it comes into view; on a screen tall enough to show
              it at once, it rises from the first paint (components/Motion). */}
          <Reveal variant="rise">
            <Box mt={32}>
              <HeroCarousel shots={heroShots} />
            </Box>
          </Reveal>
        </Container>
      </Box>

      {/* ─── The Problem ─── */}
      <ProblemSection />

      {/* ─── The Solution ─── */}
      <SolutionSection />

      {/* ─── Repo Trust ─── */}
      {/* Right under the Solution: few Git apps say what a cloned repo can run
          on its own, and this was a row of "In action", seven sections down
          (findergit-website#159). `overflowX: clip` as there: the screenshot
          comes in from the side. */}
      <Box component="section" aria-labelledby={trustTitle} py={80} style={{ overflowX: 'clip' }}>
        <Container size="xl">
          <FeatureRow
            section={{ eyebrow: 'Repo Trust', titleId: trustTitle }}
            icon={IconShieldHalfFilled}
            iconColor="indigo"
            title="Catch a supply-chain worm before it runs"
            description="Cloning or pulling a repo can quietly arm it to run code — on folder open, on agent load, on npm install. Repo Trust surfaces that auto-run surface in plain language and detects the obfuscated dropper behind supply-chain worms like Shai-Hulud / Miasma — across your branches, not just the one you checked out. It flags changes after a pull, walks you through cleanup if a repo looks compromised, and never runs anything it finds."
            image="/screenshot-feature-trust.png"
            imageAlt="The Trust card open on a repository, listing its auto-run hooks with a plain-language explanation of what each one runs"
            href="/docs/repo-trust"
          />
        </Container>
      </Box>

      {/* ─── Features ─── */}
      {/* `scrollMarginTop`: the header is fixed, and the Features link in it
          would otherwise land the eyebrow under it (its height, banner included). */}
      <Box
        py={80}
        id="features"
        style={{ scrollMarginTop: 'var(--app-shell-header-height, 4rem)' }}
      >
        <Container size="lg">
          <Reveal variant="rise">
            <Stack align="center" gap="md" mb={48}>
              <Text size="sm" fw={700} tt="uppercase" style={{ letterSpacing: 3 }} c="findergit.3">
                And there&apos;s more
              </Text>
              <Title order={2} ta="center" fz={{ base: 32, sm: 42 }} fw={900}>
                Beyond the at-a-glance overview
              </Title>
              <Text c="dimmed" ta="center" size="lg" maw={620}>
                The control center is the core. Around it, the tools for when you go deeper into a
                repo.
              </Text>
            </Stack>
          </Reveal>

          {/* The last card stretches over the cells its row would leave
              empty, at every width (`featureGrid`). */}
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg" className={classes.featureGrid}>
            {features.map((feature, i) => (
              // Each card lands on its own reveal, a column's worth of stagger
              // apart. Wrapped rather than given the props: the card lifts on
              // hover with a transform of its own, and two transforms on one
              // element fight. The wrapper is the grid cell, so it carries the
              // leftover card's span and the card fills it to keep rows level.
              <Reveal key={feature.title} delay={(i % 3) * 120} radius={16}>
                {/* Whole card is a Next.js Link via Mantine's polymorphic
                  `component` prop — keeps the Paper/Raycast card styling while
                  making the entire card clickable, keyboard-focusable, and
                  prefetched. `cardLink` resets the anchor's default text color /
                  underline and adds a focus-visible ring matching the hover tint. */}
                <Paper
                  component={Link}
                  href={feature.href}
                  p="lg"
                  h="100%"
                  className={`${classes.featureCard} ${classes.cardLink}`}
                  // Per-card accent: resolve the feature's Mantine palette hex
                  // into the --card-color CSS var the card's tint/border/glow read.
                  style={
                    { '--card-color': `var(--mantine-color-${feature.color}-5)` } as CSSProperties
                  }
                >
                  {feature.since && isRecent(feature.since, config.app.version) && (
                    <Badge className={classes.newBadge} variant="filled" size="sm" radius="sm">
                      New
                    </Badge>
                  )}
                  <Stack gap={10} align="flex-start">
                    {feature.image ? (
                      // Through next/image too: the file is a 256px icon
                      // (68 KB as a PNG), drawn at 48.
                      <Image
                        component={NextImage}
                        src={feature.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={48}
                        height={48}
                        w={48}
                        h={48}
                        radius="md"
                        className={classes.featureIcon}
                      />
                    ) : (
                      <ThemeIcon
                        size={48}
                        radius="md"
                        color={feature.color}
                        variant="light"
                        className={classes.featureIcon}
                      >
                        <feature.icon size={26} />
                      </ThemeIcon>
                    )}
                    <Text fw={700} fz={18}>
                      {feature.title}
                    </Text>
                    <Text c="dimmed" size="sm" lh={1.55}>
                      {feature.description}
                    </Text>
                  </Stack>
                </Paper>
              </Reveal>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* ─── Diff Viewer ─── */}
      <DiffViewerSection />

      {/* ─── AI Commit Messages ─── */}
      <AICommitSection />

      {/* ─── Built for macOS ─── */}
      <BuiltForMacSection />

      {/* ─── In action — feature showcase with alternating image/copy rows ─── */}
      {/* `overflowX: clip`: each row's screenshot comes in from the side, 80px
          out, and a transformed box that far out would widen the page for the
          length of the spring. `clip` makes no scroll container, so the
          shadows above and below are not cut. */}
      <Box
        component="section"
        aria-labelledby={inActionTitle}
        py={96}
        style={{ overflowX: 'clip' }}
      >
        <Container size="xl">
          <Reveal variant="rise">
            <Stack align="center" gap="md" mb={72}>
              <Text size="sm" fw={700} tt="uppercase" style={{ letterSpacing: 3 }} c="findergit.3">
                In action
              </Text>
              <Title
                id={inActionTitle}
                order={2}
                ta="center"
                fz={{ base: 32, sm: 42 }}
                fw={900}
                c="white"
              >
                Built around the way you actually work
              </Title>
              <Text c="gray.4" ta="center" size="lg" maw={640}>
                Four touches that make Git feel native to the file browser — not bolted on top.
              </Text>
            </Stack>
          </Reveal>

          <Stack gap={96}>
            <FeatureRow
              icon={IconEye}
              iconColor="blue"
              title="Preview any file without leaving the browser"
              description="Press Space (or ⌘Y) on any file and FinderGit previews it inline — source code with full syntax highlighting, rendered Markdown, images, PDFs and media. Space or Escape closes it again, Finder-style. No app switch, no terminal round-trip when you're just trying to remember what a folder contains."
              image="/screenshot-feature-code-preview.png"
              imageAlt="Source code preview with syntax highlighting inside FinderGit"
              href="/docs/file-browser#quick-look"
            />

            <FeatureRow
              icon={IconSparkles}
              iconColor="grape"
              title="Commit messages, generated from your diff"
              description="Click ✨ Write with AI under the commit field — get a properly-formatted message in about a second. Conventional Commits, optional emoji prefix, three tone presets. Free for everyone, no account, no API key to manage."
              image="/screenshot-feature-ai-commit.png"
              imageAlt="The Write with AI button under the commit field, with four files staged, in the FinderGit detail panel"
              href="/docs/ai-commit-messages"
              reverse
            />

            <FeatureRow
              icon={IconGitCompare}
              iconColor="cyan"
              title="Diffs at the file level, with one-click stage"
              description="Click any modified file and the detail panel shows the patch — additions in green, deletions in red, line numbers preserved. The Stage button right above adds the file to the index without dropping into a shell."
              image="/screenshot-feature-diff.png"
              imageAlt="File-level diff view in the FinderGit detail panel"
              href="/docs/diff-viewer"
            />

            <FeatureRow
              icon={IconDatabase}
              iconColor="teal"
              title="Reclaim the space your repos waste"
              description="The Maintenance card shows exactly where a repository's Git data goes — packs, loose objects, undo history. A one-click Optimize tidies it up, and a careful Deep Clean frees the rest while your stashes stay safe. And the Size column gives you every repo's footprint at a glance, so you always know which one to clean first."
              image="/screenshot-feature-maintenance.png"
              imageAlt="The Maintenance card open, showing the Git disk-space breakdown with Optimize and Deep Clean actions in FinderGit"
              href="/docs/repo-maintenance"
              reverse
            />
          </Stack>
        </Container>
      </Box>

      {/* ─── Get Started CTA ─── */}
      <Box pos="relative" py={80} className={`fg-feather ${classes.ctaGround}`}>
        <Container size="lg" pos="relative" style={{ zIndex: 1 }}>
          <Reveal variant="rise">
            <Stack align="center" gap="lg">
              <Text size="sm" fw={700} tt="uppercase" style={{ letterSpacing: 3 }} c="findergit.3">
                Get Started
              </Text>
              <Title order={2} ta="center" fz={{ base: 36, sm: 48 }} fw={900} c="white">
                Every repo, under control.
              </Title>
              <Text c="dimmed" ta="center" size="lg" maw={500}>
                Download FinderGit and see — and manage — every repository from one native window.
              </Text>

              {/*
                48px of padding a side only from xs up: on a 320px screen the
                button measured 321.6px in a 288px column and widened the page
                by a pixel. With 20px it is 266px there.
              */}
              <Button
                href="/download"
                component="a"
                leftSection={<IconDownload size={20} />}
                size="xl"
                radius="xl"
                px={{ base: 'lg', xs: 48 }}
                mt="md"
              >
                Download for macOS
              </Button>
              <Text c="dimmed" size="sm">
                Free &middot; macOS 15 Sequoia or later
              </Text>
            </Stack>
          </Reveal>
        </Container>
      </Box>

      {/* ─── FAQ ─── */}
      <Container size="lg">
        <Stack align="center" gap="md" my={64}>
          <Reveal variant="rise">
            <Stack align="center" gap="md">
              <Text size="sm" fw={700} tt="uppercase" style={{ letterSpacing: 3 }} c="findergit.3">
                FAQ
              </Text>
              <Title order={2} ta="center" fz={{ base: 32, sm: 42 }} fw={900}>
                Frequently Asked Questions
              </Title>
            </Stack>
          </Reveal>
          <Reveal variant="rise" delay={120} style={{ width: '100%', maxWidth: 700 }}>
            <Box mt="md">
              <FAQ />
            </Box>
          </Reveal>
        </Stack>
      </Container>

      {/* ─── Community: the Discord server, for what the FAQ did not answer ─── */}
      <DiscordCallToAction />

      {/* The mascot that follows the scroll down to the footer's Support card */}
      <ScrollGuide tips={tips} />
    </>
  );
}
