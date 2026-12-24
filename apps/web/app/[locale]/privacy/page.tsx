import { getTranslations } from 'next-intl/server';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { TranslationList } from '@/components/TranslationList';

// Force dynamic rendering to bypass SSG issue
export const dynamic = 'force-dynamic';

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  await params; // Validate params exist
  const t = await getTranslations('legal');

  return (
    <div className={g.page}>
      <PageHead
        ground="lilac"
        titleId="privacy-title"
        title={t('privacy.title')}
        lead={t('privacy.lastUpdated', { date: t('privacy.lastUpdatedDate') })}
        tile="tile-gate"
      >
        <p>{t('privacy.reviewNote')}</p>
      </PageHead>

      <section className={g.paper}>
        <div className={g.wrap}>
          <div className={g.prose}>
            <h2>{t('privacy.intro.title')}</h2>
            <p>{t('privacy.intro.content')}</p>

            <h2>{t('privacy.dataCollection.title')}</h2>
            <h3>{t('privacy.dataCollection.providedInfo.title')}</h3>
            <TranslationList t={t} translationKey="privacy.dataCollection.providedInfo.items" />

            <h3>{t('privacy.dataCollection.automaticInfo.title')}</h3>
            <TranslationList t={t} translationKey="privacy.dataCollection.automaticInfo.items" />

            {/* How visits are counted, and how to refuse it. The second paragraph
                names the network provider's own count and goes when that count
                does: delete it here and its `edgeProvider` key in the three
                languages together. */}
            <h3>{t('privacy.dataCollection.visitCounting.title')}</h3>
            <p>{t('privacy.dataCollection.visitCounting.content')}</p>
            <p>{t('privacy.dataCollection.visitCounting.edgeProvider')}</p>

            <h2>{t('privacy.dataUse.title')}</h2>
            <p>{t('privacy.dataUse.description')}</p>
            <TranslationList t={t} translationKey="privacy.dataUse.items" />

            <h2>{t('privacy.dataSharing.title')}</h2>
            <p>{t('privacy.dataSharing.description')}</p>
            <TranslationList t={t} translationKey="privacy.dataSharing.items" />

            <h2>{t('privacy.dataSecurity.title')}</h2>
            <p>{t('privacy.dataSecurity.description')}</p>
            <TranslationList t={t} translationKey="privacy.dataSecurity.items" />

            <h2>{t('privacy.cookies.title')}</h2>
            <p>{t('privacy.cookies.description')}</p>
            <TranslationList t={t} translationKey="privacy.cookies.items" />
            <p>{t('privacy.cookies.note')}</p>

            <h2>{t('privacy.userRights.title')}</h2>
            <p>{t('privacy.userRights.description')}</p>
            <TranslationList t={t} translationKey="privacy.userRights.items" />

            <h2>{t('privacy.dataRetention.title')}</h2>
            <p>{t('privacy.dataRetention.content')}</p>

            <h2>{t('privacy.minors.title')}</h2>
            <p>{t('privacy.minors.content')}</p>

            <h2>{t('privacy.changes.title')}</h2>
            <p>{t('privacy.changes.content')}</p>

            <h2>{t('privacy.contact.title')}</h2>
            <p>{t('privacy.contact.description')}</p>
            <ul>
              <li>{t('privacy.contact.responsible')}</li>
              <li>{t('privacy.contact.address')}</li>
              <li>{t('privacy.contact.channel')}</li>
            </ul>

            {/* Authority wording is deliberately generic (INAI was extinguished by the
                2024-2025 reform). Pending counsel/Tezca review per ruling R47. */}
            <h2>{t('privacy.authority.title')}</h2>
            <p>{t('privacy.authority.content')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
