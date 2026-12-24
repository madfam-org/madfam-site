import { getTranslations } from 'next-intl/server';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { TranslationList } from '@/components/TranslationList';

// Every string on this page comes from the `cookies` namespace (es/en/pt).
// The cookie table lists only what the site actually sets: the next-intl
// locale cookie (session) and Cloudflare's bot-management cookie. Visit
// counting (self-hosted Umami) uses no cookie and no browser storage; the
// notice's dismissal and the theme live in localStorage. Full text pending counsel/Tezca review (ruling R47).
export default async function CookiesPage({ params }: { params: Promise<{ locale: string }> }) {
  await params; // Validate params exist
  const t = await getTranslations('cookies');

  const necessaryCookies = [
    {
      name: 'NEXT_LOCALE',
      purpose: t('sections.types.localeCookie'),
      duration: t('sections.types.session'),
    },
    {
      name: '__cf_bm',
      purpose: t('sections.types.cloudflareCookie'),
      duration: t('sections.types.thirtyMinutes'),
    },
  ];

  return (
    <div className={g.page}>
      <PageHead
        ground="lilac"
        titleId="cookies-title"
        title={t('title')}
        lead={t('lastUpdated', { date: t('lastUpdatedDate') })}
        tile="tile-gate"
      />

      <section className={g.paper}>
        <div className={g.wrap}>
          <div className={g.prose}>
            <section>
              <h2>{t('sections.whatAreCookies.title')}</h2>
              <p>{t('sections.whatAreCookies.description')}</p>
            </section>

            <section>
              <h2>{t('sections.howWeUse.title')}</h2>
              <p>{t('sections.howWeUse.description')}</p>
              <ul>
                <li>
                  <strong>{t('sections.howWeUse.essential')}:</strong>{' '}
                  {t('sections.howWeUse.essentialDescription')}
                </li>
                <li>
                  <strong>{t('sections.howWeUse.analytics')}:</strong>{' '}
                  {t('sections.howWeUse.analyticsDescription')}
                </li>
                <li>
                  <strong>{t('sections.howWeUse.preference')}:</strong>{' '}
                  {t('sections.howWeUse.preferenceDescription')}
                </li>
                <li>
                  <strong>{t('sections.howWeUse.marketing')}:</strong>{' '}
                  {t('sections.howWeUse.marketingDescription')}
                </li>
              </ul>
            </section>

            <section>
              <h2>{t('sections.types.title')}</h2>

              <h3>{t('sections.types.necessaryTitle')}</h3>
              <div className={g.tableScroll}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{t('sections.types.columns.name')}</th>
                      <th scope="col">{t('sections.types.columns.purpose')}</th>
                      <th scope="col">{t('sections.types.columns.duration')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {necessaryCookies.map(cookie => (
                      <tr key={cookie.name}>
                        <td>{cookie.name}</td>
                        <td>{cookie.purpose}</td>
                        <td>{cookie.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>{t('sections.types.localStorage')}</p>
            </section>

            <section>
              <h2>{t('sections.thirdParty.title')}</h2>
              <p>{t('sections.thirdParty.description')}</p>
            </section>

            <section>
              <h2>{t('sections.managing.title')}</h2>
              <p>{t('sections.managing.description')}</p>
              <p>{t('sections.managing.browserIntro')}</p>
              <TranslationList t={t} translationKey="sections.managing.browserItems" />
            </section>

            <section>
              <h2>{t('sections.preferences.title')}</h2>
              <p>{t('sections.preferences.description')}</p>
            </section>

            <section>
              <h2>{t('sections.changes.title')}</h2>
              <p>{t('sections.changes.description')}</p>
            </section>

            <section>
              <h2>{t('sections.contact.title')}</h2>
              <p>{t('sections.contact.description')}</p>
              <ul>
                <li>{t('sections.contact.responsible')}</li>
                <li>{t('sections.contact.address')}</li>
                <li>{t('sections.contact.channel')}</li>
              </ul>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
