'use client';

import type { ReactNode } from 'react';
import NextImage from 'next/image';
import Link from 'next/link';
import {
  IconArrowRight,
  IconBell,
  IconCommand,
  IconFolderOpen,
  IconGitBranch,
  IconSparkles,
} from '@tabler/icons-react';
import {
  Anchor,
  Box,
  Button,
  Container,
  Grid,
  Kbd,
  List,
  Stack,
  Text,
  ThemeIcon,
  Title,
  VisuallyHidden,
} from '@mantine/core';
import { Reveal, revealItem } from '@/components/Motion/Reveal';
import { RaycastFilm } from '@/components/Tutorial/RaycastFilm';
import { FEATURE_SIZES } from '@/components/Welcome/feature-sizes';
import classes from './RaycastSection.module.css';

/*
 * FinderGit for Raycast, in the Store since 2027-01-01, drawn as what a Raycast
 * user recognises at a glance: its launcher with "findergit" typed in it, whose
 * rows are the extension's own commands and link to their part of
 * /docs/raycast. Beside it the extension's film, the one that page has.
 *
 * It sits right after "Built for macOS": one more native place the app's list
 * is in. Each row says only what /docs/raycast says; `RaycastSection.test.tsx`
 * holds the rows' names and links, and the versions below, to that page.
 */

const STORE = 'https://www.raycast.com/Undolog/findergit';

interface Row {
  title: string;
  body: ReactNode;
  icon: typeof IconGitBranch;
  color: string;
  href: string;
}

const commands: Row[] = [
  {
    title: 'Repositories',
    body: (
      <>
        Every repository FinderGit follows, starting with the ones that have something to commit,
        push or pull.{' '}
        <Kbd size="xs" className={classes.key} aria-hidden>
          ↵
        </Kbd>
        <VisuallyHidden>Return</VisuallyHidden> opens one in FinderGit.
      </>
    ),
    icon: IconGitBranch,
    color: 'findergit',
    href: '/docs/raycast#repositories',
  },
  {
    title: 'Waiting Repositories Menu Bar',
    body: 'How many have something to commit, push or pull, and which. One look before you close the Mac.',
    icon: IconBell,
    color: 'orange',
    href: '/docs/raycast#waiting-repositories-menu-bar',
  },
  {
    title: 'Open in FinderGit',
    body: 'Opens what is selected in the Finder, or the folder in front. Or type a path after the command.',
    icon: IconFolderOpen,
    color: 'teal',
    href: '/docs/raycast#open-in-findergit',
  },
];

const ask: Row = {
  title: 'Ask @findergit',
  body: '“Is there anything I have not pushed?” It answers from the same list, and its one tool is read-only.',
  icon: IconSparkles,
  color: 'grape',
  href: '/docs/raycast#ask-findergit',
};

function LauncherRow({ row, index }: { row: Row; index: number }) {
  return (
    <li {...revealItem('rise', 260 + index * 90)}>
      <Link href={row.href} className={classes.row} data-selected={index === 0 || undefined}>
        <ThemeIcon
          variant="light"
          color={row.color}
          size={36}
          radius="md"
          className={classes.rowIcon}
          aria-hidden
        >
          <row.icon size={20} />
        </ThemeIcon>
        <span>
          <span className={classes.rowTitle}>{row.title}</span>{' '}
          <span className={classes.rowBody}>{row.body}</span>
        </span>
        <IconArrowRight size={16} className={classes.rowGo} aria-hidden />
      </Link>
    </li>
  );
}

export function RaycastSection() {
  return (
    // `overflowX: clip`: the film comes in from the side, as the In action
    // screenshots do. `scrollMarginTop`: the header is fixed.
    <Box
      component="section"
      id="raycast"
      aria-labelledby="raycast-title"
      py={96}
      className={`fg-feather ${classes.ground}`}
      style={{ overflowX: 'clip', scrollMarginTop: 'var(--app-shell-header-height, 4rem)' }}
    >
      <Container size="xl" pos="relative" style={{ zIndex: 1 }}>
        <Reveal variant="rise">
          <Stack align="center" gap="md" mb={56}>
            <Text size="sm" fw={700} tt="uppercase" style={{ letterSpacing: 3 }} c="findergit.3">
              In Raycast
            </Text>
            <Title
              id="raycast-title"
              order={2}
              ta="center"
              fz={{ base: 32, sm: 42 }}
              fw={900}
              textWrap="balance"
            >
              Your repositories, from the keyboard.
            </Title>
            <Text c="dimmed" ta="center" size="lg" maw={640}>
              What did I leave uncommitted? Is everything pushed? A free extension answers in
              Raycast, from the repositories FinderGit follows.
            </Text>
          </Stack>
        </Reveal>

        <Grid gap={{ base: 32, md: 56 }} align="center">
          <Grid.Col span={{ base: 12, md: 5 }}>
            <Reveal radius="var(--mantine-radius-lg)" className={classes.launcher}>
              {/* A picture of a search field, not a field. */}
              <div className={classes.search} aria-hidden>
                <NextImage src="/icon-64x64.png" width={22} height={22} alt="" />
                <span>findergit</span>
                <span className={classes.caret} />
                <span className={classes.hint}>Raycast Store · Free</span>
              </div>

              <p id="raycast-commands" className={classes.group}>
                Commands
              </p>
              <ul className={classes.rows} aria-labelledby="raycast-commands">
                {commands.map((row, i) => (
                  <LauncherRow key={row.title} row={row} index={i} />
                ))}
              </ul>

              <p id="raycast-ai" className={classes.group}>
                Raycast AI
              </p>
              <ul className={classes.rows} aria-labelledby="raycast-ai">
                <LauncherRow row={ask} index={commands.length} />
              </ul>
            </Reveal>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Reveal variant="right" className={classes.film}>
              <RaycastFilm sizes={FEATURE_SIZES} structuredData={false} />
            </Reveal>
          </Grid.Col>
        </Grid>

        <Reveal variant="rise" className={classes.foot}>
          <div>
            <Title order={3} fz={16} fw={700}>
              It changes nothing in your repositories
            </Title>
            <Text c="dimmed" size="sm" lh={1.6} mt={6}>
              The extension reads the list FinderGit keeps. It never commits, pushes, pulls or
              fetches.
            </Text>
          </div>
          <div>
            <Title order={3} fz={16} fw={700}>
              What it needs
            </Title>
            <List c="dimmed" size="sm" mt={6} spacing={2}>
              <List.Item>
                The free{' '}
                <Anchor href="/download" inherit>
                  FinderGit app
                </Anchor>
                , 0.84 or later. Keep a window open, so the list stays up to date
              </List.Item>
              <List.Item>Raycast 2, on macOS Tahoe with Apple silicon</List.Item>
              <List.Item>Raycast Pro, only to ask @findergit</List.Item>
            </List>
          </div>
          <div className={classes.store}>
            <Button
              component="a"
              href={STORE}
              target="_blank"
              rel="noopener"
              size="md"
              radius="xl"
              leftSection={<IconCommand size={18} />}
            >
              Install from the Raycast Store
            </Button>
            <Text c="dimmed" size="sm">
              New to Raycast?{' '}
              <Anchor
                href="https://raycast.com/?via=undolog"
                target="_blank"
                rel="sponsored noopener"
                inherit
              >
                Get Raycast
              </Anchor>{' '}
              (affiliate link)
            </Text>
          </div>
        </Reveal>
      </Container>
    </Box>
  );
}
