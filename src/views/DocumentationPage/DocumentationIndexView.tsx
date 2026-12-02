import { FC } from 'react';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { ContactModalProvider, ContactRequestButton } from '@/src/widgets/Contact';
import { CONTACTS, DOC_SYSTEMS, docsPath } from '@/src/shared/config';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { getDocumentation } from './content';
import { Breadcrumbs } from './ui/Breadcrumbs';
import { DocItem } from './ui/DocItem';
import { DocStack } from './ui/DocStack';
import { DocSwitchLink } from './ui/DocSwitchLink';
import cls from './Documentation.module.scss';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';

interface DocumentationIndexViewProps {
  locale: string;
}

const PREVIEW_DOCS = 4;
const pad = (index: number) => String(index + 1).padStart(2, '0');

/**
 * DocumentationIndexView — каталог документации: системы, документы о закупках
 * и запрос недостающего документа
 */
export const DocumentationIndexView: FC<DocumentationIndexViewProps> = ({ locale }) => {
  const t = useTranslations('documentation');
  const { systems, procurement } = getDocumentation(locale);
  const totalDocs = DOC_SYSTEMS.reduce((sum, slug) => sum + systems[slug].documents.length, 0);

  return (
    <ContactModalProvider>
      <article className={cls.page}>
        <Container maxWidth="xxl">
          <Breadcrumbs
            label={t('breadcrumbs.label')}
            items={[{ label: t('breadcrumbs.home'), href: '/' }, { label: t('breadcrumbs.docs') }]}
          />

          <header className={classNames(cls.hero, {}, [cls.heroBare])}>
            <div className={cls.heroMain}>
              <p className={cls.kicker}>{t('kicker')}</p>
              <h1 className={cls.heroTitlePlain}>{t('indexTitle')}</h1>
              <p className={cls.lead}>{t('indexLead')}</p>
            </div>

            <div className={cls.heroArt}>
              <DocStack count={totalDocs} />
              <dl className={cls.facts}>
                <div>
                  <dt>{t('stats.systems', { count: DOC_SYSTEMS.length })}</dt>
                  <dd>{DOC_SYSTEMS.length}</dd>
                </div>
                <div>
                  <dt>{t('stats.documents', { count: totalDocs })}</dt>
                  <dd>{totalDocs}</dd>
                </div>
                <div>
                  <dt>{t('stats.format')}</dt>
                  <dd>{t('stats.formatValue')}</dd>
                </div>
              </dl>
            </div>
          </header>

          <section className={cls.block} aria-labelledby="systems-title">
            <div className={cls.blockHead}>
              <span className={cls.sectionNumber}>01</span>
              <span className={cls.blockKicker}>{t('systemsKicker')}</span>
            </div>
            <h2 id="systems-title" className={cls.blockTitle}>{t('systemsTitle')}</h2>

            <ul className={cls.systems}>
              {DOC_SYSTEMS.map((slug) => {
                const system = systems[slug];
                const rest = system.documents.length - PREVIEW_DOCS;
                return (
                  <li key={slug}>
                    <DocSwitchLink href={docsPath(slug)} className={cls.systemCard}>
                      <span className={cls.systemTop}>
                        <span className={cls.systemCode}>{system.code}</span>
                        <span className={cls.systemCount}>
                          {t('documentsCount', { count: system.documents.length })}
                        </span>
                      </span>
                      <span className={cls.systemName}>{system.name}</span>
                      <span className={cls.systemDocs}>
                        {system.documents.slice(0, PREVIEW_DOCS).map((doc) => (
                          <span key={doc.id} className={cls.systemDoc}>{doc.title}</span>
                        ))}
                        {rest > 0 && <span className={cls.systemMore}>+{rest}</span>}
                      </span>
                      <span className={cls.systemOpen}>
                        {t('openSystem')} <ArrowGlyph />
                      </span>
                    </DocSwitchLink>
                  </li>
                );
              })}
            </ul>
          </section>

          <section id="procurement" className={cls.block} aria-labelledby="procurement-title">
            <div className={cls.blockHead}>
              <span className={cls.sectionNumber}>02</span>
              <span className={cls.blockKicker}>{t('procurement.kicker')}</span>
            </div>
            <h2 id="procurement-title" className={cls.blockTitle}>{t('procurement.title')}</h2>
            <p className={cls.blockLead}>{t('procurement.lead')}</p>

            <ol className={cls.docList}>
              {procurement.map((doc, index) => (
                <DocItem key={doc.id} doc={doc} number={pad(index)} />
              ))}
            </ol>
          </section>

          <aside className={cls.help}>
            <div>
              <h2 className={cls.helpTitle}>{t('help.title')}</h2>
              <p className={cls.helpText}>{t('help.text')}</p>
            </div>
            <div className={cls.helpActions}>
              <ContactRequestButton variant="filled" size="l">
                {t('help.cta')}
              </ContactRequestButton>
              <a href={`mailto:${CONTACTS.email}`} className={cls.helpMail}>{CONTACTS.email}</a>
            </div>
          </aside>
        </Container>
      </article>
    </ContactModalProvider>
  );
};
