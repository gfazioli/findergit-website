'use client';

import {
  IconArrowUp,
  IconCheck,
  IconFolder,
  IconLayoutList,
  IconPencil,
  IconShieldHalfFilled,
  IconStar,
  IconStarFilled,
} from '@tabler/icons-react';
import {
  Badge,
  type BadgeProps,
  Box,
  Container,
  Group,
  Paper,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { Reveal, revealItem } from '@/components/Motion/Reveal';
import { ScrollNumber } from '@/components/Motion/ScrollNumber';

type Trust = 'none' | 'hooks' | 'changed';
type State = 'changes' | 'ahead' | 'level';

/** The app's own colour and symbol for each state: the list, the sidebar and
 *  the bar at the foot all read this one, as they do in FinderGit. */
const states: Record<State, { color: string; icon: typeof IconCheck }> = {
  changes: { color: 'orange', icon: IconPencil },
  ahead: { color: 'green', icon: IconArrowUp },
  level: { color: 'gray', icon: IconCheck },
};

const repos: Array<{
  name: string;
  branch: string;
  branchColor: string;
  status: string;
  state: State;
  stars: number;
  size: string;
  trust: Trust;
}> = [
  {
    name: 'my-ios-app',
    branch: 'main',
    branchColor: 'gray',
    status: 'Up to date',
    state: 'level',
    stars: 128,
    size: '24 MB',
    trust: 'none',
  },
  {
    name: 'api-server',
    branch: 'develop',
    branchColor: 'gray',
    status: '3 changes',
    state: 'changes',
    stars: 47,
    size: '156 MB',
    trust: 'hooks',
  },
  {
    name: 'design-system',
    branch: 'feat/tokens',
    branchColor: 'violet',
    status: '2 ahead',
    state: 'ahead',
    stars: 312,
    size: '8 MB',
    trust: 'none',
  },
  {
    name: 'landing-page',
    branch: 'main',
    branchColor: 'gray',
    status: 'Up to date',
    state: 'level',
    stars: 12,
    size: '3 MB',
    trust: 'none',
  },
  {
    name: 'cli-tools',
    branch: 'v2.0',
    branchColor: 'yellow',
    status: '1 change',
    state: 'changes',
    stars: 89,
    size: '41 MB',
    trust: 'changed',
  },
];

const trustHelp: Record<Exclude<Trust, 'none'>, string> = {
  hooks: 'Auto-run hooks — review before trusting',
  changed: 'Auto-run surface changed since last seen',
};

// The redesigned sidebar, in miniature: Library + status-driven Smart Views +
// remote Filters. `active` marks the current scope; `dot` is the Smart View's
// accent colour.
type SidebarItem =
  | { section: string }
  | { label: string; count?: number; active?: boolean; dot?: string };

/**
 * When each row's Git state arrives, in ms after the window starts to land.
 * The window comes in as plain as the Finder list above it, folders and names
 * only; then, row by row, what FinderGit adds pops in beside each name. That
 * is the Problem section's "before" turning into this "after", the one morph
 * on the page that says what the product does.
 */
const rowDelay = (row: number) => 450 + row * 110;

/**
 * The totals tally while the rows light up, from the second row on. They read
 * zeros until then, and holding that for the whole second the rows take
 * (`rowDelay(5)`, where they started) was a long look at "000 MB".
 */
const TALLY_DELAY = rowDelay(1);

const sidebar: SidebarItem[] = [
  { section: 'Library' },
  { label: 'All Repositories', count: 5, active: true },
  { label: 'Favorites' },
  { section: 'Smart Views' },
  { label: 'Needs Attention', count: 3, dot: states.changes.color },
  { label: 'Changes', count: 2, dot: states.changes.color },
  { label: 'Ahead', count: 1, dot: states.ahead.color },
  { label: 'Up to Date', count: 2, dot: states.level.color },
  { section: 'Filters' },
  { label: 'GitHub' },
];

/** What the bar at the foot counts, each with the dot of its state. */
const tallies = [
  { text: '3 need attention', dot: states.changes.color },
  { text: '1 ahead', dot: states.ahead.color },
];

function StateDot({ color }: { color: string }) {
  return (
    <Box
      w={7}
      h={7}
      style={{
        borderRadius: '50%',
        backgroundColor: `var(--mantine-color-${color}-5)`,
        flexShrink: 0,
      }}
    />
  );
}

function StatusPill({ state, children, ...rest }: BadgeProps & { state: State }) {
  const { color, icon: Icon } = states[state];
  return (
    // Nothing to do is plain grey text: a pill is for what asks for something.
    // `miw`: on a phone the names give way, never the state.
    <Badge
      {...rest}
      variant={state === 'level' ? 'transparent' : 'light'}
      color={color}
      c={state === 'level' ? 'dimmed' : undefined}
      size="sm"
      radius="sm"
      miw="max-content"
      tt="none"
      leftSection={<Icon size={11} stroke={2.5} aria-hidden />}
    >
      {children}
    </Badge>
  );
}

export function SolutionSection() {
  return (
    <Box py={80}>
      <Container size="lg">
        <Reveal variant="rise">
          <Stack align="center" gap="md" mb={48}>
            <Text size="sm" fw={700} tt="uppercase" style={{ letterSpacing: 3 }} c="findergit.3">
              The Solution
            </Text>
            <Title order={2} ta="center" fz={{ base: 32, sm: 42 }} fw={900} c="white">
              One window. All your repos. Always live.
            </Title>
          </Stack>
        </Reveal>

        {/* Mock window. The wrapper is the reveal's scope: the window lands,
            and the Git state inside it pops in after (see `rowDelay`). */}
        <Reveal radius="var(--mantine-radius-lg)" style={{ maxWidth: 900, marginInline: 'auto' }}>
          <Paper
            radius="lg"
            bg="var(--mantine-color-dark-7)"
            style={{ overflow: 'hidden', border: '1px solid var(--mantine-color-dark-5)' }}
          >
            {/* Title bar */}
            <Group
              px="md"
              py="sm"
              bg="var(--mantine-color-dark-6)"
              style={{ borderBottom: '1px solid var(--mantine-color-dark-5)' }}
            >
              <Group gap={8}>
                <Box w={12} h={12} style={{ borderRadius: '50%', backgroundColor: '#ff5f57' }} />
                <Box w={12} h={12} style={{ borderRadius: '50%', backgroundColor: '#febc2e' }} />
                <Box w={12} h={12} style={{ borderRadius: '50%', backgroundColor: '#28c840' }} />
              </Group>
              <Text size="sm" c="dimmed" style={{ fontFamily: 'monospace' }}>
                FinderGit — All Repositories
              </Text>
            </Group>

            {/* Body: status sidebar + repo list */}
            <Group gap={0} align="stretch" wrap="nowrap">
              {/* Sidebar */}
              <Stack
                gap={2}
                p="sm"
                w={186}
                visibleFrom="sm"
                style={{ flexShrink: 0, borderRight: '1px solid var(--mantine-color-dark-5)' }}
              >
                {sidebar.map((item, i) =>
                  'section' in item ? (
                    <Text
                      key={item.section}
                      size="xs"
                      fw={700}
                      tt="uppercase"
                      c="dimmed"
                      mt={i === 0 ? 0 : 10}
                      mb={2}
                      style={{ letterSpacing: 1 }}
                    >
                      {item.section}
                    </Text>
                  ) : (
                    <Group
                      key={item.label}
                      justify="space-between"
                      wrap="nowrap"
                      gap={6}
                      px={8}
                      py={4}
                      style={{
                        borderRadius: 6,
                        backgroundColor: item.active
                          ? 'var(--mantine-color-findergit-light)'
                          : undefined,
                      }}
                    >
                      <Group gap={7} wrap="nowrap" style={{ minWidth: 0 }}>
                        {item.dot ? (
                          <StateDot color={item.dot} />
                        ) : item.label === 'All Repositories' ? (
                          <IconLayoutList size={14} color="var(--mantine-color-findergit-4)" />
                        ) : item.label === 'Favorites' ? (
                          <IconStar size={14} color="var(--mantine-color-dark-2)" />
                        ) : (
                          <Box w={7} h={7} style={{ flexShrink: 0 }} />
                        )}
                        <Text
                          size="xs"
                          c={item.active ? 'findergit.4' : 'gray.4'}
                          fw={item.active ? 600 : 400}
                          truncate
                        >
                          {item.label}
                        </Text>
                      </Group>
                      {item.count !== undefined && (
                        <Text size="xs" c="dimmed" style={{ fontFamily: 'monospace' }}>
                          <ScrollNumber value={item.count} delay={rowDelay(0)} />
                        </Text>
                      )}
                    </Group>
                  )
                )}
              </Stack>

              {/* Repo list */}
              <Stack gap={0} px="lg" py="md" style={{ flex: 1, minWidth: 0 }}>
                {repos.map((repo, row) => (
                  <Group
                    key={repo.name}
                    justify="space-between"
                    wrap="nowrap"
                    py="sm"
                    style={{ borderBottom: '1px solid var(--mantine-color-dark-6)' }}
                  >
                    <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                      <IconFolder size={18} color="var(--mantine-color-dark-2)" />
                      <Text size="sm" c="gray.3" style={{ fontFamily: 'monospace' }} truncate>
                        {repo.name}
                      </Text>
                      {repo.trust !== 'none' && (
                        <IconShieldHalfFilled
                          {...revealItem('pop', rowDelay(row) + 180)}
                          size={15}
                          color={
                            repo.trust === 'changed'
                              ? 'var(--mantine-color-orange-5)'
                              : 'var(--mantine-color-yellow-5)'
                          }
                          aria-label={trustHelp[repo.trust]}
                        />
                      )}
                    </Group>
                    <Group gap="sm" wrap="nowrap">
                      <Group gap={3} wrap="nowrap" visibleFrom="sm">
                        <IconStarFilled size={11} color="var(--mantine-color-yellow-5)" />
                        <Text size="xs" c="dimmed" style={{ fontFamily: 'monospace' }}>
                          <ScrollNumber value={repo.stars} delay={rowDelay(row) - 100} />
                        </Text>
                      </Group>
                      <Text
                        size="xs"
                        c="dimmed"
                        visibleFrom="sm"
                        style={{ fontFamily: 'monospace', minWidth: 52, textAlign: 'right' }}
                      >
                        <ScrollNumber value={repo.size} delay={rowDelay(row) - 100} />
                      </Text>
                      <Badge
                        {...revealItem('pop', rowDelay(row))}
                        variant="light"
                        color={repo.branchColor}
                        size="sm"
                        radius="sm"
                      >
                        {repo.branch}
                      </Badge>
                      <StatusPill {...revealItem('pop', rowDelay(row) + 70)} state={repo.state}>
                        {repo.status}
                      </StatusPill>
                    </Group>
                  </Group>
                ))}
              </Stack>
            </Group>

            {/* Summary bar */}
            <Group
              px="md"
              py={7}
              justify="space-between"
              wrap="nowrap"
              bg="var(--mantine-color-dark-6)"
              style={{ borderTop: '1px solid var(--mantine-color-dark-5)' }}
            >
              <Text size="xs" c="dimmed" style={{ fontFamily: 'monospace' }}>
                <ScrollNumber value="5 repositories" delay={TALLY_DELAY} />
              </Text>
              <Group gap="md" wrap="nowrap" visibleFrom="sm">
                {tallies.map((tally) => (
                  <Group key={tally.text} gap={6} wrap="nowrap">
                    <StateDot color={tally.dot} />
                    <Text size="xs" c="dimmed" style={{ fontFamily: 'monospace' }}>
                      <ScrollNumber value={tally.text} delay={TALLY_DELAY} />
                    </Text>
                  </Group>
                ))}
              </Group>
              <Text size="xs" c="dimmed" style={{ fontFamily: 'monospace' }}>
                <ScrollNumber value="232 MB" delay={TALLY_DELAY} />
              </Text>
            </Group>
          </Paper>
        </Reveal>
      </Container>
    </Box>
  );
}
