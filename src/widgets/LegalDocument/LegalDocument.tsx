import { FC } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Container } from '@/src/shared/ui/Container';
import { OPERATOR } from '@/src/shared/config';
import type { LegalVersion } from '@/src/shared/config';
import type { LegalDocument as LegalDocumentContent } from '@/src/shared/lib/legal';
import { LegalBlocks } from './LegalBlocks';
import { LegalRichText } from './LegalRichText';
import { LegalToc, type LegalTocItem } from './LegalToc';
import { PrintButton } from './PrintButton';
import cls from './LegalDocument.module.scss';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';

interface LegalDocumentProps {
  document: LegalDocumentContent;
  version: LegalVersion;
  locale: string;
  /** Связанный документ — ссылка в конце (политика ↔ согласие) */
  related?: { href: string; label: string };
}

// Дата документа — календарная, без сдвига поясом сервера или браузера
function formatEffectiveDate(isoDate: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

const toSectionNumber = (index: number) => String(index + 1).padStart(2, '0');

/**
 * LegalDocument - редакционная вёрстка юридического документа:
 * шапка с редакцией и реквизитами оператора, выжимка, оглавление со scrollspy,
 * нумерованные разделы с якорями. Текст рендерится на сервере
 */
export const LegalDocument: FC<LegalDocumentProps> = (props) => {
  const { document, version, locale, related } = props;
  const t = useTranslations('legal');
  const isRu = locale === 'ru';

  const tocItems: LegalTocItem[] = document.sections.map((section, index) => ({
    id: section.id,
    number: toSectionNumber(index),
    title: section.title,
  }));

  return (
    <article className={cls.LegalDocument}>
      <Container maxWidth="xxl">
        <header id="document-top" className={cls.header}>
          <p className={cls.kicker}>{t('kicker')}</p>
          <h1 className={cls.title}>{document.title}</h1>
          <p className={cls.lead}>{document.lead}</p>

          <div className={cls.metaRow}>
            <span className={cls.metaItem}>{t('version', { version: version.version })}</span>
            <span className={cls.metaItem}>
              {t('effective')}{' '}
              <time dateTime={version.effectiveDate}>
                {formatEffectiveDate(version.effectiveDate, locale)}
              </time>
            </span>
            <PrintButton label={t('print')} />
          </div>

          <dl className={cls.operator}>
            <div>
              <dt>{t('operator')}</dt>
              <dd>{isRu ? OPERATOR.shortNameRu : OPERATOR.shortNameEn}</dd>
            </div>
            {OPERATOR.inn && (
              <div>
                <dt>{t('inn')}</dt>
                <dd>{OPERATOR.inn}</dd>
              </div>
            )}
            {OPERATOR.ogrn && (
              <div>
                <dt>{t('ogrn')}</dt>
                <dd>{OPERATOR.ogrn}</dd>
              </div>
            )}
            <div>
              <dt>{t('email')}</dt>
              <dd>
                <a href={`mailto:${OPERATOR.email}`} className={cls.link}>{OPERATOR.email}</a>
              </dd>
            </div>
          </dl>

          {document.translationNote && (
            <p className={cls.note}>{document.translationNote}</p>
          )}
        </header>

        <div className={cls.layout}>
          <aside className={cls.aside}>
            <LegalToc items={tocItems} label={t('toc')} />
          </aside>

          <div className={cls.body}>
            <details className={cls.mobileToc}>
              <summary>{t('toc')}</summary>
              <ol className={cls.tocList}>
                {tocItems.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className={cls.tocLink}>
                      <span className={cls.tocNumber} aria-hidden="true">{item.number}</span>
                      <span>{item.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>

            {document.summary && (
              <section className={cls.summary} aria-labelledby="legal-summary">
                <h2 id="legal-summary" className={cls.summaryTitle}>{document.summary.title}</h2>
                <ul className={cls.summaryList}>
                  {document.summary.items.map((item, index) => (
                    <li key={index}>
                      <LegalRichText value={item} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {document.sections.map((section, index) => {
              const number = toSectionNumber(index);
              return (
                <section
                  key={section.id}
                  id={section.id}
                  className={cls.section}
                  aria-labelledby={`${section.id}-title`}
                >
                  <h2 id={`${section.id}-title`} className={cls.sectionTitle}>
                    <span className={cls.sectionNumber}>{number}</span>
                    <span>{section.title}</span>
                    <a
                      href={`#${section.id}`}
                      className={cls.anchor}
                      aria-label={t('sectionLink', { title: section.title })}
                    >
                      #
                    </a>
                  </h2>
                  <div className={cls.sectionBody}>
                    <LegalBlocks blocks={section.blocks} />
                  </div>
                </section>
              );
            })}

            <footer className={cls.docFooter}>
              {related && (
                <Link href={related.href} className={cls.relatedLink}>
                  {related.label} <ArrowGlyph />
                </Link>
              )}
              <a href="#document-top" className={cls.backToTop}>
                {t('backToTop')} <span aria-hidden="true">↑</span>
              </a>
            </footer>
          </div>
        </div>
      </Container>
    </article>
  );
};
