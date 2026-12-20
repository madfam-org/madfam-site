import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ProductCard } from '../corporate/ProductCard';
import { EcosystemLayerGrid } from '../ecosystem/EcosystemLayerGrid';
import { LifecycleBadge } from '../ecosystem/LifecycleBadge';
import { PlatformGrid } from '../ecosystem/PlatformGrid';
import { PLATFORMS } from '@/lib/data/platforms';
import { render, screen } from '@/test-utils/providers';

/**
 * Ruling R59: every card that shows a product carries its status, read from the
 * registry's lifecycle, in one vocabulary.
 */
const LABELS = {
  live: 'En producción',
  degraded: 'Disponible — servicio degradado',
  beta: 'Beta',
  incubating: 'Próximamente',
} as const;

const count = (lifecycle: keyof typeof LABELS) =>
  PLATFORMS.filter(platform => platform.lifecycle === lifecycle).length;

/** Badges on screen whose text is exactly «Estado: <label>». */
const badges = (container: HTMLElement, label: string) =>
  [...container.querySelectorAll('span')].filter(node => node.textContent === `Estado: ${label}`);

describe('lifecycle badges (R59)', () => {
  it.each(Object.entries(LABELS))('%s reads «%s», and says it is a status', (lifecycle, label) => {
    const { container } = render(<LifecycleBadge lifecycle={lifecycle as keyof typeof LABELS} />);
    expect(container).toHaveTextContent(`Estado: ${label}`);
  });

  it('the product card shows the status of its product', () => {
    const { container } = render(
      <ProductCard
        product={{
          name: 'Ejemplo',
          description: 'Descripción',
          audience: 'Público',
          badge: 'Self-service',
          lifecycle: 'degraded',
          primaryCta: { label: 'Ir', url: '/es' },
          secondaryCta: { label: 'Contacto', url: '/es/contact' },
          features: [],
        }}
      />
    );
    expect(badges(container, LABELS.degraded)).toHaveLength(1);
    expect(screen.getByText('Self-service')).toBeInTheDocument();
  });

  // An async Server Component: it cannot be rendered here, so read its source.
  it('/platforms uses the shared badge for its cards', () => {
    const page = readFileSync(join(__dirname, '../../app/[locale]/platforms/page.tsx'), 'utf8');
    expect(page.match(/<LifecycleBadge/g)).toHaveLength(2);
  });

  it.each([
    ['the home grid', <EcosystemLayerGrid key="home" locale="es" />],
    ['the ecosystem grid', <PlatformGrid key="ecosystem" />],
  ])('%s badges every product once', (_name, grid) => {
    const { container } = render(grid);
    expect(count('live')).toBeGreaterThan(0);
    expect(count('degraded')).toBeGreaterThan(0);
    for (const [lifecycle, label] of Object.entries(LABELS)) {
      expect(badges(container, label), lifecycle).toHaveLength(
        count(lifecycle as keyof typeof LABELS)
      );
    }
  });
});
