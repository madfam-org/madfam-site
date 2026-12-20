import { PlatformCTA } from '../platforms/PlatformCTA';
import { PlatformHero } from '../platforms/PlatformHero';
import { getPlatformBySlug, type Platform } from '@/lib/data/platforms';
import { render, screen } from '@/test-utils/providers';

/**
 * A waitlist button must do what it says (RFC 0107 MW-9). It used to be a
 * newsletter form that answered "Thanks for subscribing!" and sent nothing; it
 * is now a link to the contact form, which stores the request.
 */
const upcoming: Platform = {
  ...getPlatformBySlug('enclii')!,
  status: 'coming-soon',
  lifecycle: 'incubating',
  primaryCTA: { type: 'waitlist', labelKey: 'shared.joinWaitlist' },
};

const CONTACT = '/es/contact?intent=platform&product=enclii';

describe('platform waitlist', () => {
  it('closes an upcoming platform page with a link to the contact form', () => {
    const { container } = render(
      <PlatformCTA platform={upcoming} i18nKey="enclii" locale="es" comingSoon />,
      { locale: 'es' }
    );
    expect(screen.getByRole('link', { name: 'Unirse a la Lista de Espera' })).toHaveAttribute(
      'href',
      CONTACT
    );
    expect(container.querySelector('form, input')).toBeNull();
  });

  it('opens an upcoming platform page with the same link, and no e-mail field', () => {
    const { container } = render(
      <PlatformHero platform={upcoming} i18nKey="enclii" locale="es" />,
      {
        locale: 'es',
      }
    );
    // An upcoming product's main button reads its lifecycle label.
    expect(screen.getByRole('link', { name: 'Próximamente' })).toHaveAttribute('href', CONTACT);
    expect(container.querySelector('form, input')).toBeNull();
  });
});
