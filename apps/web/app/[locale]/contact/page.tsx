import { getTranslations } from 'next-intl/server';
import { BookingLauncher } from '@/components/booking/BookingLauncher';
import contact from '@/components/garden/contact.module.css';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { LeadForm } from '@/components/LeadForm';
import { catalogProductSlug } from '@/lib/contact-link';
import { siteAttribution } from '@/lib/kalya-embed';

// The discovery call opens MADFAM's Kalya flow in-page; its href is Kalya's own page.
const DISCOVERY_CALL_BOOKING = siteAttribution('contact');

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ intent?: string; product?: string }>;
}) {
  await params; // Validate params exist
  const { intent, product } = await searchParams;
  const t = await getTranslations();

  return (
    <div className={g.page}>
      <PageHead
        ground="gold"
        titleId="contact-title"
        title={
          <>
            {t('contact.hero.titlePrefix')} {t('contact.hero.titleHighlight')}
          </>
        }
        lead={t('contact.hero.subtitle')}
        tile="tile-kiosk"
      />

      {/* The form on the page ground, with the other ways to reach us beside it */}
      <section aria-labelledby="contact-form-title" className={g.paper}>
        <div className={`${g.wrap} ${contact.layout}`}>
          <div>
            <h2 id="contact-form-title" className={`${g.title} ${contact.formTitle}`}>
              {t('contact.form.title')}
            </h2>
            <LeadForm
              source="contact-page"
              initialIntent={intent}
              product={catalogProductSlug(product)}
            />
          </div>

          {/* Contact Info. No phone, opening hours or response-time promise:
              no staffed line exists and no SLA is confirmed (ruling R47,
              default K2). The mailbox canon is settled separately. */}
          <div className={contact.aside}>
            <div>
              <h3 className={g.subtitle}>{t('contact.alternativeContact.title')}</h3>
              <dl className={`${g.ruled} ${contact.ruledEnd}`}>
                <div>
                  <dt className={g.names}>{t('common.metadata.email')}</dt>
                  <dd>
                    <a href="mailto:hola@madfam.io" className={g.textLink}>
                      hola@madfam.io
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className={g.names}>{t('contact.alternativeContact.location')}</dt>
                  <dd>{t('contact.alternativeContact.city')}</dd>
                  <dd>{t('contact.alternativeContact.remoteService')}</dd>
                </div>
              </dl>
            </div>

            <div className={contact.help}>
              <h3 className={g.subtitle}>{t('contact.immediateHelp.title')}</h3>
              <p>{t('contact.immediateHelp.subtitle')}</p>
              <BookingLauncher
                attribution={DISCOVERY_CALL_BOOKING}
                target="_blank"
                className={g.textLink}
              >
                {t('contact.immediateHelp.scheduleCall')}
              </BookingLauncher>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
