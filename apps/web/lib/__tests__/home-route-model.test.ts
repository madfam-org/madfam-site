import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { messages } from '@madfam-site/i18n';

/**
 * Ruling R58: the home has one route model, the four routes of the offer-path
 * router. "Tres caminos" and "Dos formas de trabajar con nosotros" repeated the
 * choice with other names and are gone, copy included.
 */
const SECOND_ROUTE_MODEL =
  /tres caminos|three paths|três caminhos|dos formas de trabajar|two ways to work|duas formas de trabalhar/i;

describe('one route model on the home page (R58)', () => {
  const home = readFileSync(join(__dirname, '../../components/EcosystemHomePage.tsx'), 'utf8');

  it('renders the four-route router and no second model', () => {
    expect(home.match(/<OfferPathRouter \/>/g)).toHaveLength(1);
    expect(home).not.toMatch(/data-section="(integration-flow|engagement-tracks)"/);
  });

  for (const locale of ['es', 'en', 'pt'] as const) {
    it(`${locale}: no copy names a second set of paths`, () => {
      expect(JSON.stringify(messages[locale])).not.toMatch(SECOND_ROUTE_MODEL);
      expect(messages[locale].corporate).not.toHaveProperty('engagementTracks');
      expect(messages[locale].ecosystem.homepage).not.toHaveProperty('threePaths');
    });
  }
});
