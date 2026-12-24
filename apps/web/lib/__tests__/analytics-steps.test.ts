import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STEPS as SITE_STEPS } from '../visits';

// test/setup.ts replaces the package with spies for every other test; this one
// is about the package itself.
vi.unmock('@madfam-site/analytics');

type Package = typeof import('@madfam-site/analytics');

describe('what the site sends to the counting script', () => {
  let pkg: Package;
  const track = vi.fn();

  beforeEach(async () => {
    track.mockReset();
    (window as unknown as { umami?: unknown }).umami = { track };
    pkg = await vi.importActual<Package>('@madfam-site/analytics');
  });
  afterEach(() => {
    delete (window as unknown as { umami?: unknown }).umami;
  });

  it('uses the same closed list of steps as the collector', () => {
    expect([...pkg.STEPS]).toEqual([...SITE_STEPS]);
  });

  it('sends a contact button pressed as «cta click», with the product when the link names one', () => {
    pkg.analytics.track('cta_click', { target: 'contact', product: 'karafiel' });
    pkg.analytics.track('cta_click', { target: 'contact' });
    expect(track).toHaveBeenNthCalledWith(1, 'cta_click', {
      product: 'karafiel',
      target: 'contact',
    });
    expect(track).toHaveBeenNthCalledWith(2, 'cta_click', {
      product: 'madfam-site',
      target: 'contact',
    });
  });

  it('sends a lead as «lead sent», with slugs only', () => {
    pkg.useFormTracking().trackLeadCaptured({
      source: 'marketing_contact',
      form: 'lead-form',
      email: 'a@b.co',
      note: 'Please call me',
    });
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('lead_sent', {
      product: 'madfam-site',
      target: 'marketing_contact',
    });
  });

  it('sends a first touch of a form as «form started» and a booking as «booking made»', () => {
    pkg.useFormTracking().trackFormStart('marketing_contact');
    pkg.analytics.track('booking_completed', { eventType: 'Intro call 30', source: 'footer-cta' });
    expect(track.mock.calls).toEqual([
      ['form_started', { product: 'madfam-site', target: 'marketing_contact' }],
      ['booking_made', { product: 'madfam-site', target: 'footer-cta' }],
    ]);
  });

  it('sends nothing for an identity, an error, an engagement score or any other name', () => {
    pkg.analytics.identify('person-42', { email: 'a@b.co' });
    pkg.analytics.page('home');
    pkg.analytics.trackError('TypeError: x is undefined', 'https://madfam.io/app.js:1:2', 'high');
    pkg.analytics.trackEngagement('focus', 'page-hidden', 123);
    pkg.analytics.trackSessionQuality(80, { duration: '12.0' });
    pkg.analytics.trackLanguageChanged('es', 'en');
    pkg.useFormTracking().trackContactStarted('lead-form');
    pkg.useFormTracking().trackContactCompleted('lead-form');
    pkg.useFormTracking().trackFormError('lead-form', 'email invalid: a@b');
    pkg.useConversionTracking().trackServiceFunnelStep('contact', 'demo', { source: 'x' });
    pkg.useErrorTracking().trackError('boom');
    pkg.useFeatureTracking().trackFeatureUsage('calculator');
    expect(track).not.toHaveBeenCalled();
  });

  it('sends nothing when the page did not load the counting script', () => {
    delete (window as unknown as { umami?: unknown }).umami;
    expect(() =>
      pkg.useFormTracking().trackLeadCaptured({ source: 'marketing_contact' })
    ).not.toThrow();
    expect(track).not.toHaveBeenCalled();
  });

  it('never lets the script break the page', () => {
    track.mockImplementation(() => {
      throw new Error('script fault');
    });
    expect(() =>
      pkg.useFormTracking().trackLeadCaptured({ source: 'marketing_contact' })
    ).not.toThrow();
  });
});
