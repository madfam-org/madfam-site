import { vi } from 'vitest';
import { messages } from '@madfam-site/i18n';
import { GardenHomePage } from '@/components/home/GardenHomePage';
import { PLATFORMS, type Platform } from '@/lib/data/platforms';
import { REGISTRY_PRODUCTS } from '@/lib/data/platforms.generated';
import { render, screen, within } from '@/test-utils/providers';

vi.mock('@/components/home/garden-fonts', () => ({ garden: 'garden-fonts' }));

const LOCALES = ['es', 'en', 'pt'] as const;

describe.each(LOCALES)('the home as a garden block (%s)', locale => {
  const copy = messages[locale].home;
  const section = (title: string) => within(screen.getByRole('region', { name: title }));

  it('has one h1, the promise, and fills in every name and count', () => {
    const { container } = render(<GardenHomePage />, { locale });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(copy.hero.title);
    expect(container.textContent).not.toMatch(/[{}]|home\.|platforms(Registry)?\./);
  });

  it('makes each house of the town a link to its route', () => {
    render(<GardenHomePage />, { locale });
    const town = within(screen.getByRole('navigation', { name: copy.routes.title }));
    const houses = town.getAllByRole('link').map(link => link.getAttribute('href'));
    expect(houses).toEqual(
      ['products', 'programs', 'ecosystem', 'about'].map(page => `/${locale}/${page}`)
    );
    for (const id of ['platform', 'build', 'ecosystem', 'partner'] as const) {
      expect(town.getByRole('link', { name: copy.routes[id].title })).toBeInTheDocument();
    }
  });

  it('drops a platform from "in production" and from "ready today" when it stops being live', () => {
    const platform = PLATFORMS.find(({ slug }) => slug === 'karafiel') as Platform;
    const { lifecycle } = platform;
    const shown = () => {
      const { unmount } = render(<GardenHomePage />, { locale });
      const strip = section(copy.production.title)
        .getAllByRole('heading', { level: 3 })
        .map(heading => heading.textContent);
      const ready = section(copy.routes.title).queryByText(/ · /)?.textContent;
      unmount();
      return { strip, ready };
    };

    expect(shown().strip).toContain(platform.name);
    expect(shown().ready).toContain(platform.name);
    try {
      platform.lifecycle = 'degraded';
      expect(shown().strip).not.toContain(platform.name);
      expect(shown().ready).not.toContain(platform.name);
    } finally {
      platform.lifecycle = lifecycle;
    }
  });

  it('names no platform that is still to come', () => {
    const { container } = render(<GardenHomePage />, { locale });
    const toCome = Object.values(REGISTRY_PRODUCTS).filter(p => p.lifecycle === 'incubating');
    expect(toCome.length).toBeGreaterThan(0);
    for (const { name } of toCome) expect(container.textContent).not.toContain(name);
  });

  it('shows the catalog as four groups, with no platform named (MW-2)', () => {
    render(<GardenHomePage />, { locale });
    const ecosystem = section(copy.ecosystem.title);
    expect(ecosystem.getAllByRole('term')).toHaveLength(4);
    expect(ecosystem.getAllByRole('link')).toHaveLength(1);
    const text = screen.getByRole('region', { name: copy.ecosystem.title }).textContent;
    for (const { name } of PLATFORMS) expect(text).not.toContain(name);
    expect(text).toContain(String(PLATFORMS.length));
  });

  it('ends on the contact form, once for each route, and holds no form itself', () => {
    const { container } = render(<GardenHomePage />, { locale });
    const intents = section(copy.final.title)
      .getAllByRole('link')
      .map(link => link.getAttribute('href'))
      .filter(href => href?.startsWith(`/${locale}/contact?intent=`));
    expect(new Set(intents).size).toBe(4);
    expect(container.querySelector('form, input')).toBeNull();
  });

  it('keeps the drawings out of the accessibility tree', () => {
    const { container } = render(<GardenHomePage />, { locale });
    for (const svg of container.querySelectorAll('svg')) {
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    }
  });
});

/** Ruling R58: the four routes are the home's only route model. */
it.each(LOCALES)('%s: no copy names a second set of paths', locale => {
  expect(JSON.stringify(messages[locale])).not.toMatch(
    /tres caminos|three paths|três caminhos|dos formas de trabajar|two ways to work|duas formas de trabalhar/i
  );
});
