import { describe, expect, it } from 'vitest';
import { messages } from '@madfam-site/i18n';
import { getOfferPaths } from '@/lib/data/offer-paths';

describe('the four routes of the home (R58)', () => {
  it('gives each route a page that says more', () => {
    const pages = getOfferPaths('en').map(({ id, href }) => [id, href]);
    expect(pages).toEqual([
      ['platform', '/en/products'],
      ['build', '/en/programs'],
      ['ecosystem', '/en/ecosystem'],
      ['partner', '/en/about'],
    ]);
  });

  it('gives each route the contact form with its own intent chosen', () => {
    for (const locale of ['es', 'en', 'pt'] as const) {
      const { intents } = messages[locale].leadForm;
      for (const { contactHref } of getOfferPaths(locale)) {
        const [path, intent] = contactHref.split('?intent=');
        expect(path).toBe(`/${locale}/contact`);
        expect(intents).toHaveProperty(intent as string);
      }
    }
  });
});
