import { getLocalizedUrl, type Locale, type RouteKey } from '@madfam-site/i18n';

export type OfferPathId = 'platform' | 'build' | 'ecosystem' | 'partner';

export interface OfferPath {
  id: OfferPathId;
  /** The page that tells this visitor more. */
  href: string;
  /** The contact form with this visitor's intent already chosen. */
  contactHref: string;
}

// The home's one route model (ruling R58). Copy lives in the i18n catalog under
// `home.routes`; this module only owns ids and destinations.
const ROUTES: Record<OfferPathId, { page: RouteKey; intent: string }> = {
  platform: { page: 'products', intent: 'platform' },
  build: { page: 'programs', intent: 'build-with-madfam' },
  ecosystem: { page: 'ecosystem', intent: 'ecosystem-membership' },
  partner: { page: 'about', intent: 'partner-invest' },
};

export const OFFER_PATH_IDS = Object.keys(ROUTES) as readonly OfferPathId[];

export function getOfferPaths(locale: Locale): OfferPath[] {
  return OFFER_PATH_IDS.map(id => ({
    id,
    href: getLocalizedUrl(ROUTES[id].page, locale),
    contactHref: `${getLocalizedUrl('contact', locale)}?intent=${ROUTES[id].intent}`,
  }));
}
