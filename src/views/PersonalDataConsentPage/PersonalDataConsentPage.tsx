import { FC } from 'react';
import { useTranslations } from 'next-intl';
import { LegalDocument } from '@/src/widgets/LegalDocument';
import { PD_CONSENT_VERSION } from '@/src/shared/config';
import { pdConsentEn } from './content/en';
import { pdConsentRu } from './content/ru';

interface PersonalDataConsentViewProps {
  locale: string;
}

/**
 * PersonalDataConsentView - согласие на обработку ПДн отдельным документом
 * (ч. 1 ст. 9 152-ФЗ в ред. с 01.09.2025). Ссылка на него — у чекбокса формы заявки
 */
export const PersonalDataConsentView: FC<PersonalDataConsentViewProps> = ({ locale }) => {
  const t = useTranslations('legal');

  return (
    <LegalDocument
      document={locale === 'ru' ? pdConsentRu : pdConsentEn}
      version={PD_CONSENT_VERSION}
      locale={locale}
      related={{ href: '/privacy_policy', label: t('relatedPolicy') }}
    />
  );
};
