import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server.node';
import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen, within } from '@/test-utils';
import { Welcome } from '../Welcome/Welcome';
import { RaycastSection } from './RaycastSection';

const ROOT = join(__dirname, '..', '..');
const DOCS = readFileSync(join(ROOT, 'content', 'raycast.mdx'), 'utf8');
const FILM = 'https://www.youtube.com/watch?v=wf0_Ieoo5n8';

/**
 * The ids /docs/raycast gives its headings, each with its text: the docs
 * engine's own rule (`lib/mdx/remark-heading-ids.mjs`) over the page's
 * headings, run in Node because Jest cannot load the slugger it uses.
 */
function headingsOfTheDocsPage(): Map<string, string> {
  const headings = [...DOCS.matchAll(/^#{1,6} (.+)$/gm)].map((m) => m[1].trim());
  const script = `
    import remarkHeadingIds from './lib/mdx/remark-heading-ids.mjs';
    const children = JSON.parse(process.argv[1]).map((value) => ({
      type: 'heading',
      children: [{ type: 'text', value }],
    }));
    remarkHeadingIds()({ type: 'root', children });
    console.log(
      JSON.stringify(children.map((h) => [h.data.hProperties.id, h.children[0].value]))
    );
  `;
  const out = execFileSync(
    process.execPath,
    ['--input-type=module', '--eval', script, JSON.stringify(headings)],
    { cwd: ROOT, encoding: 'utf8' }
  );
  return new Map(JSON.parse(out));
}

describe('RaycastSection', () => {
  it('links every row to its own part of /docs/raycast', () => {
    render(<RaycastSection />);
    const headings = headingsOfTheDocsPage();
    const rows = ['Commands', 'Raycast AI'].flatMap((name) =>
      within(screen.getByRole('list', { name })).getAllByRole('link')
    );
    expect(rows).toHaveLength(4);
    for (const row of rows) {
      const [page, anchor] = row.getAttribute('href')!.split('#');
      expect(page).toBe('/docs/raycast');
      const heading = headings.get(anchor);
      expect({ anchor, heading }).toEqual({ anchor, heading: expect.any(String) });
      expect(within(row).getByText(heading!)).toBeInTheDocument();
    }
  });

  it('says what it needs as that page does', () => {
    render(<RaycastSection />);
    const needs = screen.getByRole('heading', { name: 'What it needs' }).parentElement!;
    for (const need of ['0.84 or later', 'Raycast 2', 'macOS Tahoe with Apple silicon']) {
      expect(needs).toHaveTextContent(need);
      expect(DOCS).toContain(need);
    }
    expect(needs).toHaveTextContent('Raycast Pro, only to ask @findergit');
  });

  it('opens the Store, and marks the affiliate link as one', () => {
    render(<RaycastSection />);
    expect(screen.getByRole('link', { name: 'Install from the Raycast Store' })).toHaveAttribute(
      'href',
      'https://www.raycast.com/Undolog/findergit'
    );
    const affiliate = screen.getByRole('link', { name: 'Get Raycast' });
    expect(affiliate).toHaveAttribute('href', 'https://raycast.com/?via=undolog');
    expect(affiliate).toHaveAttribute('rel', 'sponsored noopener');
    expect(affiliate.parentElement).toHaveTextContent('(affiliate link)');
  });

  it('serves nothing of YouTube but the plain link to the film', () => {
    const html = renderToString(
      <MantineProvider>
        <Welcome />
      </MantineProvider>
    );
    expect(html.split(`href="${FILM}"`)).toHaveLength(2);
    expect(html.replace(`href="${FILM}"`, '')).not.toMatch(/youtu|ytimg|googlevideo/i);
  });

  it('plays the film in its place on a click', () => {
    const { container } = render(<RaycastSection />);
    fireEvent.click(screen.getByRole('link', { name: 'Play FinderGit for Raycast (0:42)' }));
    expect(container.querySelector('figure iframe')).toHaveAttribute(
      'src',
      expect.stringContaining('https://www.youtube-nocookie.com/embed/wf0_Ieoo5n8?autoplay=1')
    );
  });
});
