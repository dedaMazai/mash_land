import { FC } from 'react';
import { useTranslations } from 'next-intl';
import { ContactRequestLink, type ContactTopic } from '@/src/widgets/Contact';
import { FileDownload } from '@/src/shared/ui/FileDownload';
import type { DocEntry } from '../content/types';
import type { DocDownload } from '../lib/files';
import cls from '../Documentation.module.scss';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';

interface DocItemProps {
  doc: DocEntry;
  number: string;
  /** Файл документа; нет — показываем «по запросу» и кнопку заявки */
  download?: DocDownload;
  /** Тема заявки для «Запросить», если файла нет (на общей странице — без темы) */
  topic?: ContactTopic;
  /** Разделы раскрыты сразу (первый документ — основной) */
  defaultOpen?: boolean;
}

const FileIcon: FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
    <path d="M14 3v5h5M8.5 13h7M8.5 16.5h5" />
  </svg>
);

/**
 * DocItem — строка документа: номер, тип, название, краткое содержание,
 * разделы и файл. Файл скачивается через fetch; если файла нет — «по запросу» и кнопка заявки (окно с формой)
 */
export const DocItem: FC<DocItemProps> = ({ doc, number, download, topic, defaultOpen = false }) => {
  const t = useTranslations('documentation');

  return (
    <li id={`doc-${doc.id}`} className={cls.doc}>
      <span className={cls.docNumber} aria-hidden="true">{number}</span>

      <div className={cls.docMain}>
        <span className={cls.docKind}>{t(`kinds.${doc.kind}`)}</span>
        <h3 className={cls.docTitle}>{doc.title}</h3>
        <p className={cls.docSummary}>{doc.summary}</p>

        {doc.outline.length > 0 && (
          <details className={cls.outline} open={defaultOpen}>
            <summary>
              {t('outline')}
              <span className={cls.outlineCount}>{doc.outline.length}</span>
            </summary>
            <ol>
              {doc.outline.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </details>
        )}
      </div>

      <div className={cls.docFile}>
        <span className={cls.fileMeta}>
          <FileIcon />
          {download ? download.format : t('fileStatus')}
        </span>
        {download ? (
          <FileDownload
            href={download.href}
            fileName={download.saveAs}
            className={cls.fileAction}
            aria-label={t('downloadAria', { title: doc.title, format: download.format })}
          >
            {t('download')} <ArrowGlyph dir="down" />
          </FileDownload>
        ) : (
          <ContactRequestLink
            topic={topic}
            message={t('requestDocMessage', { title: doc.title })}
            className={cls.fileAction}
            aria-label={t('requestAria', { title: doc.title })}
          >
            {t('request')} <ArrowGlyph />
          </ContactRequestLink>
        )}
      </div>
    </li>
  );
};
