'use client';

import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Button } from '@/src/shared/ui/Button';
import { AnchorLink } from '@/src/shared/ui/AnchorLink';
import cls from './status.module.scss';

const HELPFUL_LINKS = [
  { key: 'about', href: '/#about' },
  { key: 'contact', href: '/#contact' },
] as const;

export default function NotFound() {
  const t = useTranslations('404');
  const tNav = useTranslations('nav');

  return (
    <Container maxWidth="xxxl" className={cls.page}>
      <p className={cls.code} aria-hidden="true">404</p>
      <h1 className={cls.title}>{t('title')}</h1>
      <p className={cls.text}>{t('description')}</p>
      <div className={cls.actions}>
        <Button as="link" href="/" variant="filled" size="l">
          {t('backHome')}
        </Button>
      </div>

      <p className={cls.linksTitle}>{t('helpful')}</p>
      <ul className={cls.links}>
        {HELPFUL_LINKS.map((link) => (
          <li key={link.key}>
            <AnchorLink href={link.href} className={cls.link}>{tNav(link.key)}</AnchorLink>
          </li>
        ))}
      </ul>
    </Container>
  );
}
