import { FC } from 'react';
import { useTranslations } from 'next-intl';
import { ContactRequestLink, type ContactTopic } from '@/src/widgets/Contact';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import type { DocEntry } from '../content/types';
import cls from '../Documentation.module.scss';

interface DocItemProps {
  doc: DocEntry;
  number: string;
  /** Тема заявки для «Запросить», пока файла нет (на общей странице — без темы) */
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
 * разделы и файл. Файлов пока нет — показываем «по запросу» и кнопку заявки (окно с формой)
 */
export const DocItem: FC<DocItemProps> = ({ doc, number, topic, defaultOpen = false }) => {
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
          {t('fileFormat')}
          {!doc.file && <span className={cls.fileStatus}>{t('fileStatus')}</span>}
        </span>
        {doc.file ? (
          <a href={doc.file} className={cls.fileAction} download>
            {t('download')} <span className={classNames(cls.arrow, {}, [cls.arrowDown])} aria-hidden="true">↓</span>
          </a>
        ) : (
          <ContactRequestLink
            topic={topic}
            message={t('requestDocMessage', { title: doc.title })}
            className={cls.fileAction}
            aria-label={t('requestAria', { title: doc.title })}
          >
            {t('request')} <span className={cls.arrow} aria-hidden="true">→</span>
          </ContactRequestLink>
        )}
      </div>
    </li>
  );
};
