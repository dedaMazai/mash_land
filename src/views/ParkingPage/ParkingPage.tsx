import { FC } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Container } from '@/src/shared/ui/Container';
import { Button } from '@/src/shared/ui/Button';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';
import { FileDownload } from '@/src/shared/ui/FileDownload';
import { ContactModalProvider, ContactRequestButton } from '@/src/widgets/Contact';
import { CONTACTS, documentFormat, downloadPath, findDocShelf } from '@/src/shared/config';
import cameraImage from '@/public/images/parking/camera.jpeg';
import userSchemeImage from '@/public/images/parking/user-scheme.png';
import adminSchemeImage from '@/public/images/parking/admin-scheme.png';
import cls from './ParkingPage.module.scss';

interface FeatureItem {
  title: string;
  text: string;
}

const isFeature = (value: unknown): value is FeatureItem =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Record<string, unknown>).title === 'string' &&
  typeof (value as Record<string, unknown>).text === 'string';

const features = (raw: unknown): FeatureItem[] => (Array.isArray(raw) ? raw.filter(isFeature) : []);

/**
 * ParkingPage — страница продукта «Копаркинг» (адрес прежнего сайта /parking):
 * описание, возможности для водителей и администраторов, стоимость, документация и заявка
 */
export const ParkingPage: FC = () => {
  const t = useTranslations('parking');
  const tDocs = useTranslations('documentation');
  const shelf = findDocShelf('parking');
  const userItems = features(t.raw('user.items'));
  const adminItems = features(t.raw('admin.items'));

  return (
    <ContactModalProvider>
      <article className={cls.page}>
        <Container maxWidth="xxl">
          <nav className={cls.breadcrumbs} aria-label={t('breadcrumbs.label')}>
            <ol>
              <li>
                <Link href="/" className={cls.crumbLink}>{t('breadcrumbs.home')}</Link>
              </li>
              <li>
                <span aria-current="page">{t('breadcrumbs.current')}</span>
              </li>
            </ol>
          </nav>

          <header className={cls.hero}>
            <div>
              <p className={cls.kicker}>{t('kicker')}</p>
              <h1 className={cls.title}>{t('title')}</h1>
              <p className={cls.lead}>{t('lead')}</p>
              <div className={cls.actions}>
                <ContactRequestButton topic="parking" message={t('request.message')} variant="filled" size="l">
                  {t('request.cta')}
                </ContactRequestButton>
                <Button as="link" href="/#parking" variant="outline" size="l">
                  {t('showOnMap')}
                </Button>
              </div>
            </div>
            <figure className={cls.figure}>
              <Image src={cameraImage} alt={t('cameraAlt')} sizes="(min-width: 1024px) 40vw, 100vw" priority />
            </figure>
          </header>

          <section className={cls.feature} aria-labelledby="parking-user">
            <div>
              <h2 id="parking-user" className={cls.sectionTitle}>{t('user.title')}</h2>
              <p className={cls.text}>{t('user.text')}</p>
              <ul className={cls.list}>
                {userItems.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong> — {item.text}
                  </li>
                ))}
              </ul>
            </div>
            <figure className={cls.figure}>
              <Image src={userSchemeImage} alt={t('user.imageAlt')} sizes="(min-width: 1024px) 45vw, 100vw" />
            </figure>
          </section>

          <section className={cls.feature} aria-labelledby="parking-admin">
            <div>
              <h2 id="parking-admin" className={cls.sectionTitle}>{t('admin.title')}</h2>
              <p className={cls.text}>{t('admin.text')}</p>
              <ul className={cls.list}>
                {adminItems.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong> — {item.text}
                  </li>
                ))}
              </ul>
              <p className={cls.text}>{t('admin.summary')}</p>
            </div>
            <figure className={cls.figure}>
              <Image src={adminSchemeImage} alt={t('admin.imageAlt')} sizes="(min-width: 1024px) 45vw, 100vw" />
            </figure>
          </section>

          <section className={cls.price} aria-labelledby="parking-price">
            <h2 id="parking-price" className={cls.sectionTitle}>{t('price.title')}</h2>
            <p className={cls.text}>{t('price.text')}</p>
            <p className={cls.text}>{t('price.install')}</p>
          </section>

          {shelf && (
            <section id="documents" className={cls.docs} aria-labelledby="parking-docs">
              <h2 id="parking-docs" className={cls.sectionTitle}>{t('documents.title')}</h2>
              <p className={cls.text}>{t('documents.lead')}</p>
              <ul className={cls.docList}>
                {shelf.documents.map((doc) => {
                  const title = t(`docs.${doc.id}`);
                  const format = documentFormat(doc);
                  return (
                    <li key={doc.id} className={cls.doc}>
                      <span className={cls.docTitle}>{title}</span>
                      <span className={cls.docFormat}>{format}</span>
                      <FileDownload
                        href={downloadPath(shelf, doc)}
                        fileName={doc.saveAs}
                        className={cls.docAction}
                        aria-label={tDocs('downloadAria', { title, format })}
                      >
                        {tDocs('download')} <ArrowGlyph dir="down" />
                      </FileDownload>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <aside className={cls.request}>
            <div>
              <h2 className={cls.requestTitle}>{t('request.title')}</h2>
              <p className={cls.text}>{t('request.text')}</p>
            </div>
            <div className={cls.requestActions}>
              <ContactRequestButton topic="parking" message={t('request.message')} variant="filled" size="l">
                {t('request.cta')}
              </ContactRequestButton>
              <a href={CONTACTS.phoneHref} className={cls.contact}>{CONTACTS.phone}</a>
              <a href={`mailto:${CONTACTS.email}`} className={cls.contact}>{CONTACTS.email}</a>
            </div>
          </aside>
        </Container>
      </article>
    </ContactModalProvider>
  );
};
