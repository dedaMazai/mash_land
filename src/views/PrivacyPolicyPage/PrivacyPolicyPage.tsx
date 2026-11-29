import { FC } from 'react';
import { useTranslations } from 'next-intl';
import { LegalDocument } from '@/src/widgets/LegalDocument';
import { PRIVACY_POLICY_VERSION } from '@/src/shared/config';
import { privacyPolicyEn } from './content/en';
import { privacyPolicyRu } from './content/ru';

interface PrivacyPolicyViewProps {
  locale: string;
}

/**
 * PrivacyPolicyView - политика в отношении обработки персональных данных (152-ФЗ, ст. 18.1).
 * Русская редакция — основная, английская — перевод
 */
export const PrivacyPolicyView: FC<PrivacyPolicyViewProps> = ({ locale }) => {
  const t = useTranslations('legal');

  return (
    <LegalDocument
      document={locale === 'ru' ? privacyPolicyRu : privacyPolicyEn}
      version={PRIVACY_POLICY_VERSION}
      locale={locale}
      related={{ href: '/personal_data_consent', label: t('relatedConsent') }}
    />
  );
};
