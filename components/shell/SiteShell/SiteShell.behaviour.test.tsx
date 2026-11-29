import config from '@/config';
import { act } from 'react';
import { fireEvent, render, screen, userEvent, within } from '@/test-utils';
import type { DocsNode, TopNavEntry } from '@/lib/docs/types';
import { SiteShell } from './SiteShell';

const mockSegment = jest.fn<string | null, []>(() => 'docs');

jest.mock('next/navigation', () => ({
  usePathname: () => '/docs',
  useSelectedLayoutSegment: () => mockSegment(),
  useRouter: () => ({ push: jest.fn() }),
}));

// Phone or desktop: jsdom matches no media query, so `matchMedia` is driven here, and a switch
// notifies the `min-width` queries' listeners, as a window crossing the breakpoint does
type Listener = (event: { matches: boolean }) => void;
let desktop = false;
const widthListeners = new Set<Listener>();
const jsdomMatchMedia = window.matchMedia;

function matchMedia(query: string) {
  const width = query.includes('min-width');
  return {
    matches: width && desktop,
    media: query,
    onchange: null,
    addEventListener: (_: string, listener: Listener) => width && widthListeners.add(listener),
    removeEventListener: (_: string, listener: Listener) => widthListeners.delete(listener),
    addListener: (listener: Listener) => width && widthListeners.add(listener),
    removeListener: (listener: Listener) => widthListeners.delete(listener),
    dispatchEvent: () => false,
  };
}

function setDesktop(value: boolean) {
  desktop = value;
  act(() => widthListeners.forEach((listener) => listener({ matches: value })));
}

// The placement of the sidebar toggle, switched per test
const sidebarConfig = config.docs.sidebar as { toggle: 'header' | 'sidebar' };
// The colour-scheme switch at the foot of the sidebar, switched per test
const docsConfig = config.docs as { colorSchemeControl: boolean };

const tree: DocsNode[] = [{ kind: 'page', key: 'index', title: 'Introduction', route: '/docs' }];

// A same-page link, as a site's "Support → Sponsor" pointing at its footer's sponsors section
const nav: TopNavEntry[] = [
  {
    key: 'support',
    title: 'Support',
    items: [{ key: 'sponsor', title: 'Sponsor', href: '#sponsors', newWindow: false }],
  },
];

const shell = () => (
  <SiteShell
    tree={tree}
    nav={nav}
    docsFooter={<footer>Docs footer</footer>}
    siteFooter={<footer>Site footer</footer>}
  >
    <p>Page</p>
  </SiteShell>
);

function renderShell() {
  render(shell());
  return document.querySelector<HTMLElement>('.mantine-AppShell-navbar')!;
}

afterEach(() => {
  window.matchMedia = jsdomMatchMedia;
});

beforeEach(() => {
  desktop = false;
  widthListeners.clear();
  window.matchMedia = matchMedia as unknown as typeof window.matchMedia;
  mockSegment.mockReturnValue('docs');
  sidebarConfig.toggle = 'header';
  docsConfig.colorSchemeControl = true;
  window.localStorage.clear();
});

describe('SiteShell', () => {
  it('opens on a skip link to the main landmark', () => {
    renderShell();
    const focusable = document.querySelectorAll('a[href], button');
    expect(focusable[0]).toHaveAttribute('href', '#main-content');
    expect(document.querySelector('main')).toHaveAttribute('id', 'main-content');
  });

  it('closes the phone navbar when a link in it is followed, even to the same page', async () => {
    const navbar = renderShell();
    expect(navbar).toHaveAttribute('data-mobile-collapsed');

    await userEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(navbar).not.toHaveAttribute('data-mobile-collapsed');

    // A menu group is a button: it opens in place and keeps the navbar open
    await userEvent.click(within(navbar).getByRole('button', { name: /Support/ }));
    expect(navbar).not.toHaveAttribute('data-mobile-collapsed');

    // `hidden`: jsdom never ends Collapse's transition, so the group stays display: none here
    await userEvent.click(within(navbar).getByRole('link', { name: 'Sponsor', hidden: true }));
    expect(navbar).toHaveAttribute('data-mobile-collapsed');
  });

  it("keeps the phone's header links in the navbar's scrolling area, with the tree", () => {
    const navbar = renderShell();
    const viewport = navbar.querySelector<HTMLElement>('.mantine-ScrollArea-viewport')!;
    expect(within(viewport).getByRole('button', { name: /Support/ })).toBeInTheDocument();
    expect(within(viewport).getByRole('link', { name: 'Introduction' })).toBeInTheDocument();
  });

  it('closes the phone navbar on Escape, the page under it inert while it is open', async () => {
    const navbar = renderShell();
    const main = document.querySelector('main')!;
    const button = screen.getByRole('button', { name: 'Open navigation' });
    expect(main).not.toHaveAttribute('inert');

    await userEvent.click(button);
    expect(main).toHaveAttribute('inert');

    // From inside the navbar: the focus goes back to the button that opened it
    within(navbar)
      .getByRole('button', { name: /Support/ })
      .focus();
    await userEvent.keyboard('{Escape}');
    expect(navbar).toHaveAttribute('data-mobile-collapsed');
    expect(main).not.toHaveAttribute('inert');
    expect(button).toHaveFocus();
  });

  it('gives the focus back to the button that was clicked, which Safari does not focus', async () => {
    const navbar = renderShell();
    const button = screen.getByRole('button', { name: 'Open navigation' });
    // A click that moves no focus, as Safari's
    fireEvent.click(button);
    expect(document.activeElement).toBe(document.body);

    within(navbar)
      .getByRole('button', { name: /Support/ })
      .focus();
    await userEvent.keyboard('{Escape}');
    expect(navbar).toHaveAttribute('data-mobile-collapsed');
    expect(button).toHaveFocus();
  });

  it('closes the phone navbar when the skip link is followed, or on Escape from it', async () => {
    const navbar = renderShell();
    const main = document.querySelector('main')!;
    const skip = screen.getByRole('link', { name: 'Skip to content' });

    await userEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    fireEvent.click(skip);
    expect(navbar).toHaveAttribute('data-mobile-collapsed');
    expect(main).not.toHaveAttribute('inert');

    await userEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    skip.focus();
    await userEvent.keyboard('{Escape}');
    expect(navbar).toHaveAttribute('data-mobile-collapsed');
  });

  it('closes the phone navbar across the breakpoint, so a narrowed window never lands inert', async () => {
    render(shell());
    const navbar = document.querySelector<HTMLElement>('.mantine-AppShell-navbar')!;
    const main = document.querySelector('main')!;
    await userEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(main).toHaveAttribute('inert');

    // Wider than the breakpoint: the page is never inert, and the phone navbar closes
    setDesktop(true);
    expect(main).not.toHaveAttribute('inert');
    expect(navbar).toHaveAttribute('data-mobile-collapsed');

    // Narrowed again: still closed, the page still reachable
    setDesktop(false);
    expect(navbar).toHaveAttribute('data-mobile-collapsed');
    expect(main).not.toHaveAttribute('inert');
  });

  it('leaves Escape to a dialog laid over the open phone navbar', async () => {
    const navbar = renderShell();
    await userEvent.click(screen.getByRole('button', { name: 'Open navigation' }));

    // Outside the header and the navbar, as the search's portal is
    const field = document.body.appendChild(document.createElement('input'));
    field.focus();
    await userEvent.keyboard('{Escape}');
    expect(navbar).not.toHaveAttribute('data-mobile-collapsed');
    field.remove();
  });

  it('renders a missing /docs page (the 404) as a page outside the docs', () => {
    // At /docs/missing the router renders the not-found segment, not the docs one
    mockSegment.mockReturnValue('/_not-found');
    const navbar = renderShell();

    expect(navbar).toHaveAttribute('data-desktop-collapsed');
    expect(screen.getByText('Site footer')).toBeInTheDocument();
    expect(screen.queryByText('Docs footer')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /the sidebar/ })).not.toBeInTheDocument();
  });

  it('keeps the sidebar toggle in the header by default', () => {
    const navbar = renderShell();
    const toggle = screen.getByRole('button', { name: 'Hide the sidebar' });
    expect(navbar).not.toContainElement(toggle);
  });

  it('puts the sidebar toggle at the foot of the sidebar, and back in the header once collapsed', async () => {
    sidebarConfig.toggle = 'sidebar';
    const navbar = renderShell();
    const header = document.querySelector<HTMLElement>('.mantine-AppShell-header')!;
    const foot = within(navbar).getByRole('button', { name: 'Hide the sidebar' });
    // The header's is always there, hidden by CSS while the sidebar is open
    const headerToggle = header.querySelector<HTMLElement>('[data-sidebar-toggle="header"]')!;
    expect(header).toHaveAttribute('data-toggle', 'sidebar');
    expect(header).not.toHaveAttribute('data-collapsed');

    // Pressed, the foot's goes out of view with the sidebar: the focus moves to the header's
    await userEvent.click(foot);
    expect(navbar).toHaveAttribute('data-desktop-collapsed');
    expect(header).toHaveAttribute('data-collapsed');
    expect(headerToggle).toHaveAccessibleName('Show the sidebar');
    expect(headerToggle).toHaveFocus();

    // And back
    await userEvent.click(headerToggle);
    expect(navbar).not.toHaveAttribute('data-desktop-collapsed');
    expect(foot).toHaveFocus();
  });

  it('offers the colour-scheme switch at the foot of the sidebar unless the site turns it off', () => {
    const navbar = renderShell();
    expect(within(navbar).getByRole('button', { name: 'Toggle color scheme' })).toBeInTheDocument();
  });

  it('drops the colour-scheme switch from the sidebar when config.docs.colorSchemeControl is false', () => {
    docsConfig.colorSchemeControl = false;
    const navbar = renderShell();
    expect(
      within(navbar).queryByRole('button', { name: 'Toggle color scheme' })
    ).not.toBeInTheDocument();
  });
});
