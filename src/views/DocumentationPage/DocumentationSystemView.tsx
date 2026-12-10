import { FC } from 'react';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Button } from '@/src/shared/ui/Button';
import { ContactModalProvider, ContactRequestButton } from '@/src/widgets/Contact';
import {
  CONTACTS,
  DOC_SYSTEMS,
  DOC_VERSIONS,
  docsPath,
  latestDocVersion,
  latestDocsPath,
  type DocSystemSlug,
} from '@/src/shared/config';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { getDocumentation } from './content';
import type { DocEntry } from './content';
import { findDownload, latestDocCount, shelfFormats, systemShelf } from './lib/files';
import { Breadcrumbs } from './ui/Breadcrumbs';
import { DocItem } from './ui/DocItem';
import { DocStack } from './ui/DocStack';
import { DocSwitchLink } from './ui/DocSwitchLink';
import { DocSystemTabs } from './ui/DocSystemTabs';
import { RequestIcon, SchemeIcon } from './ui/ActionIcons';
import cls from './Documentation.module.scss';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';

interface DocumentationSystemViewProps {
  locale: string;
  slug: DocSystemSlug;
  /** Версия документации; у систем без версий — не задана */
  version?: string;
}

const SECTIONS = ['documents', 'features', 'support'] as const;
const SUPPORT = ['install', 'training', 'maintenance'] as const;

const pad = (index: number) => String(index + 1).padStart(2, '0');

/**
 * DocumentationSystemView — документация одной системы (одной версии): шапка со стопкой документов,
 * версии и состав документации с файлами, функциональные характеристики, поддержка и соседние системы
 */
export const DocumentationSystemView: FC<DocumentationSystemViewProps> = ({ locale, slug, version }) => {
  const t = useTranslations('documentation');
  const { systems } = getDocumentation(locale);
  const system = systems[slug];

  // Документы версии — в порядке полки хранилища; описания — из контента по id
  const shelf = systemShelf(slug, version);
  const documents: readonly DocEntry[] = shelf
    ? shelf.documents.flatMap((stored) => system.documents.filter((doc) => doc.id === stored.id))
    : system.documents;
  const versions = DOC_VERSIONS[slug];
  const latest = latestDocVersion(slug);

  const position = DOC_SYSTEMS.indexOf(slug);
  const prev = systems[DOC_SYSTEMS[(position - 1 + DOC_SYSTEMS.length) % DOC_SYSTEMS.length]];
  const next = systems[DOC_SYSTEMS[(position + 1) % DOC_SYSTEMS.length]];

  return (
    <ContactModalProvider>
      <article className={cls.page}>
        <Container maxWidth="xxl">
          {/* Крошки слева, вкладки систем справа — над стопкой, колонки как у шапки */}
          <div className={cls.topbar}>
            <Breadcrumbs
              label={t('breadcrumbs.label')}
              items={[
                { label: t('breadcrumbs.home'), href: '/' },
                { label: t('breadcrumbs.docs'), href: docsPath() },
                ...(version
                  ? [
                      { label: system.code, href: latestDocsPath(slug) },
                      { label: t('version.crumb', { version }) },
                    ]
                  : [{ label: system.code }]),
              ]}
            />
            <DocSystemTabs
              key={slug}
              label={t('switcher')}
              current={slug}
              items={DOC_SYSTEMS.map((item) => ({
                slug: item,
                href: latestDocsPath(item),
                code: systems[item].code,
                name: systems[item].name,
                count: latestDocCount(item),
              }))}
            />
          </div>

          <header className={cls.hero}>
            <div className={cls.heroMain}>
              <p className={cls.kicker}>{t('kicker')}</p>
              {/*
                Название и описание у систем разной длины. Невидимые копии остальных систем лежат
                в той же ячейке сетки, поэтому блок всегда высотой с самый длинный текст на любой
                ширине — при переключении систем кнопки и стопка не прыгают.
              */}
              <div className={cls.heroText}>
                <div>
                  <h1 className={cls.heroTitle}>
                    <span className={cls.heroCode}>{system.code}</span>
                    <span className={cls.heroName}>{system.name}</span>
                  </h1>
                  <p className={cls.lead}>{system.lead}</p>
                </div>
                {DOC_SYSTEMS.filter((item) => item !== slug).map((item) => (
                  <div key={item} className={cls.heroTextGhost} aria-hidden="true" data-nosnippet="">
                    <div className={cls.heroTitle}>
                      <span className={cls.heroCode}>{systems[item].code}</span>
                      <span className={cls.heroName}>{systems[item].name}</span>
                    </div>
                    <p className={cls.lead}>{systems[item].lead}</p>
                  </div>
                ))}
              </div>
              <div className={cls.actions}>
                <ContactRequestButton
                  topic={slug}
                  message={t('requestSetMessage', { code: system.code, name: system.name })}
                  variant="filled"
                  size="l"
                  addonLeft={<RequestIcon />}
                >
                  {t('requestSet')}
                </ContactRequestButton>
                <Button as="link" href={`/#${system.mapHash}`} variant="outline" size="l" addonLeft={<SchemeIcon />}>
                  {t('showOnMap')}
                </Button>
              </div>
            </div>

            <div className={cls.heroArt}>
              <DocStack count={documents.length} />
              <dl className={cls.facts}>
                <div>
                  <dt>{t('stats.documents', { count: documents.length })}</dt>
                  <dd>{documents.length}</dd>
                </div>
                {version ? (
                  <div>
                    <dt>{t('stats.version')}</dt>
                    <dd>{version}</dd>
                  </div>
                ) : (
                  <div>
                    <dt>{t('stats.language')}</dt>
                    <dd>{t('stats.languageValue')}</dd>
                  </div>
                )}
                <div>
                  <dt>{t('stats.format')}</dt>
                  <dd>{shelf ? shelfFormats([shelf]) : '—'}</dd>
                </div>
              </dl>
            </div>
          </header>

          <div className={cls.layout}>
            <aside className={cls.aside}>
              <nav className={cls.asideBlock} aria-label={t('onPage')}>
                <p className={cls.asideLabel}>{t('onPage')}</p>
                <ol className={cls.asideList}>
                  {SECTIONS.map((id, index) => (
                    <li key={id}>
                      <a href={`#${id}`} className={cls.asideLink}>
                        <span className={cls.asideNumber} aria-hidden="true">{pad(index)}</span>
                        <span>{t(`sections.${id}`)}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <nav className={cls.asideBlock} aria-label={t('allSystems')}>
                <p className={cls.asideLabel}>{t('allSystems')}</p>
                <ul className={cls.asideList}>
                  {DOC_SYSTEMS.map((item) => {
                    const isCurrent = item === slug;
                    return (
                      <li key={item}>
                        <DocSwitchLink
                          href={latestDocsPath(item)}
                          className={classNames(cls.asideLink, { [cls.asideLinkActive]: isCurrent })}
                          aria-current={isCurrent ? 'page' : undefined}
                        >
                          <span className={cls.asideCode}>{systems[item].code}</span>
                          <span className={cls.asideCount}>{latestDocCount(item)}</span>
                        </DocSwitchLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </aside>

            <div className={cls.body}>
              <section id="documents" className={cls.section} aria-labelledby="documents-title">
                <h2 id="documents-title" className={cls.sectionTitle}>
                  <span className={cls.sectionNumber}>01</span>
                  {t('sections.documents')}
                </h2>
                <p className={cls.sectionLead}>{t('requestNote')}</p>
                {versions.length > 0 && (
                  <nav className={cls.versions} aria-label={t('version.label')}>
                    <span className={cls.versionsLabel}>{t('version.label')}</span>
                    <ul>
                      {versions.map((item) => {
                        const isCurrent = item === version;
                        return (
                          <li key={item}>
                            <DocSwitchLink
                              href={docsPath(slug, item)}
                              className={classNames(cls.version, { [cls.versionActive]: isCurrent })}
                              aria-current={isCurrent ? 'page' : undefined}
                            >
                              {t('version.current', { version: item })}
                              {item === latest && <span className={cls.versionLatest}>{t('version.latest')}</span>}
                            </DocSwitchLink>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                )}
                <ol className={cls.docList}>
                  {documents.map((doc, index) => (
                    <DocItem
                      key={doc.id}
                      doc={doc}
                      number={pad(index)}
                      download={findDownload(shelf, doc.id)}
                      topic={slug}
                      defaultOpen={index === 0}
                    />
                  ))}
                </ol>
              </section>

              <section id="features" className={cls.section} aria-labelledby="features-title">
                <h2 id="features-title" className={cls.sectionTitle}>
                  <span className={cls.sectionNumber}>02</span>
                  {t('sections.features')}
                </h2>
                <p className={cls.sectionLead}>{t('featuresLead')}</p>
                <div className={cls.modules}>
                  {system.modules.map((module) => (
                    <div key={module.title} className={cls.module}>
                      <h3 className={cls.moduleTitle}>{module.title}</h3>
                      <ul className={cls.moduleList}>
                        {module.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section id="support" className={cls.section} aria-labelledby="support-title">
                <h2 id="support-title" className={cls.sectionTitle}>
                  <span className={cls.sectionNumber}>03</span>
                  {t('sections.support')}
                </h2>
                <div className={cls.support}>
                  {SUPPORT.map((key) => (
                    <div key={key} className={cls.supportItem}>
                      <h3 className={cls.supportTitle}>{t(`support.${key}.title`)}</h3>
                      <p>{t(`support.${key}.text`)}</p>
                    </div>
                  ))}
                </div>
                <div className={cls.contacts}>
                  <p className={cls.contactsTitle}>{t('contactsTitle')}</p>
                  <dl className={cls.contactsList}>
                    <div>
                      <dt>{t('email')}</dt>
                      <dd><a href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a></dd>
                    </div>
                    <div>
                      <dt>{t('phone')}</dt>
                      <dd><a href={CONTACTS.phoneHref}>{CONTACTS.phone}</a></dd>
                    </div>
                  </dl>
                </div>
              </section>

              <nav className={cls.pager} aria-label={t('pager.label')}>
                <DocSwitchLink href={latestDocsPath(prev.slug)} className={cls.pagerLink}>
                  <span className={cls.pagerDir}><ArrowGlyph dir="prev" /> {t('pager.prev')}</span>
                  <span className={cls.pagerCode}>{prev.code}</span>
                  <span className={cls.pagerName}>{prev.name}</span>
                </DocSwitchLink>
                <DocSwitchLink href={latestDocsPath(next.slug)} className={classNames(cls.pagerLink, {}, [cls.pagerNext])}>
                  <span className={cls.pagerDir}>{t('pager.next')} <ArrowGlyph /></span>
                  <span className={cls.pagerCode}>{next.code}</span>
                  <span className={cls.pagerName}>{next.name}</span>
                </DocSwitchLink>
              </nav>
            </div>
          </div>
        </Container>
      </article>
    </ContactModalProvider>
  );
};
