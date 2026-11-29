import { FC } from 'react';
import type { LegalBlock, LegalTableBlock } from '@/src/shared/lib/legal';
import { LegalRichText } from './LegalRichText';
import cls from './LegalDocument.module.scss';

interface LegalBlocksProps {
  blocks: readonly LegalBlock[];
}

/**
 * Таблица: на широком экране — обычная, на узком — стек карточек,
 * подпись колонки берётся из data-label (без горизонтального скролла)
 */
const LegalTable: FC<{ block: LegalTableBlock }> = ({ block }) => (
  <table className={cls.table}>
    <caption className={cls.tableCaption}>{block.caption}</caption>
    <thead>
      <tr>
        {block.columns.map((column) => (
          <th key={column} scope="col">{column}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {block.rows.map((row, rowIndex) => (
        <tr key={rowIndex}>
          {row.map((cell, cellIndex) => (
            <td key={cellIndex} data-label={block.columns[cellIndex]}>
              <LegalRichText value={cell} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

/**
 * LegalBlocks - рендер блоков раздела: абзацы, списки, таблицы, определения
 */
export const LegalBlocks: FC<LegalBlocksProps> = ({ blocks }) => (
  <>
    {blocks.map((block, index) => {
      switch (block.type) {
        case 'paragraph':
          return (
            <p key={index} className={cls.paragraph}>
              <LegalRichText value={block.text} />
            </p>
          );
        case 'note':
          return (
            <p key={index} className={cls.note}>
              <LegalRichText value={block.text} />
            </p>
          );
        case 'list': {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag key={index} className={cls.list}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <LegalRichText value={item} />
                </li>
              ))}
            </ListTag>
          );
        }
        case 'definitions':
          return (
            <dl key={index} className={cls.definitions}>
              {block.items.map((item) => (
                <div key={item.term} className={cls.definition}>
                  <dt>{item.term}</dt>
                  <dd>
                    <LegalRichText value={item.text} />
                  </dd>
                </div>
              ))}
            </dl>
          );
        case 'table':
          return <LegalTable key={index} block={block} />;
        default:
          return null;
      }
    })}
  </>
);
