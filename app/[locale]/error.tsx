'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Button } from '@/src/shared/ui/Button';
import cls from './status.module.scss';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errorPage');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container maxWidth="xxxl" className={cls.page}>
      <p className={cls.kicker}>{t('kicker')}</p>
      <h1 className={cls.title}>{t('title')}</h1>
      <p className={cls.text}>{t('description')}</p>
      <div className={cls.actions}>
        <Button variant="filled" size="l" onClick={reset}>
          {t('retry')}
        </Button>
        <Button as="link" href="/" variant="outline" size="l">
          {t('home')}
        </Button>
      </div>
    </Container>
  );
}
