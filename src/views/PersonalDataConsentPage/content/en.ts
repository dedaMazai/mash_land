import { OPERATOR } from '@/src/shared/config';
import type { LegalDocument } from '@/src/shared/lib/legal';

const email = { text: OPERATOR.email, href: `mailto:${OPERATOR.email}` };

export const pdConsentEn: LegalDocument = {
  title: 'Consent to Personal Data Processing',
  lead: 'You give this consent by ticking the checkbox in the request form on the site. It is a separate document from the Privacy Policy, as required by article 9 of Federal Law No. 152-FZ.',
  translationNote: 'This is a translation of the Russian-language Consent provided for convenience. In case of any discrepancy, the Russian version prevails.',
  sections: [
    {
      id: 'subject',
      title: 'Who gives consent and to whom',
      blocks: [
        {
          type: 'paragraph',
          text: [
            'I, the data subject, by completing the form on ',
            OPERATOR.site,
            ' and ticking “I consent to the processing of my personal data”, freely, of my own will and in my own interest, give specific, informed, conscious and unambiguous consent to ',
            { strong: OPERATOR.fullNameEn },
            ` (INN ${OPERATOR.inn}, OGRNIP ${OPERATOR.ogrnip}, ${OPERATOR.regionEn}; the “Operator”) to process my personal data on the terms below.`,
          ],
        },
      ],
    },
    {
      id: 'purpose',
      title: 'Purpose',
      blocks: [
        {
          type: 'paragraph',
          text: 'Reviewing my request, contacting me about it (by email or another method I specify), preparing a commercial proposal and, if I wish, concluding a contract.',
        },
      ],
    },
    {
      id: 'data',
      title: 'Personal data',
      blocks: [
        {
          type: 'list',
          items: [
            'name;',
            'email address;',
            'company name (if provided);',
            'message text and selected topics — to the extent they contain personal data;',
            'IP address, date and time of the request and of giving consent.',
          ],
        },
      ],
    },
    {
      id: 'actions',
      title: 'Operations and methods',
      blocks: [
        {
          type: 'paragraph',
          text: 'Collection, recording, systematisation, accumulation, storage, clarification (updating, modification), retrieval, use, transfer (provision, access) to the persons listed below, blocking, erasure, destruction. Processing is mixed — both automated and non-automated.',
        },
      ],
    },
    {
      id: 'processors',
      title: 'Processors',
      blocks: [
        {
          type: 'list',
          items: [
            'VK LLC (INN 7743001840, Russia) — Mail.ru email service: delivering the request to the Operator’s mailbox, storing the request and correspondence;',
            'Yandex LLC (INN 7736207543, Russia) — Yandex SmartCaptcha, protecting the form from spam.',
          ],
        },
      ],
    },
    {
      id: 'cross-border',
      title: 'Cross-border transfer',
      blocks: [
        {
          type: 'paragraph',
          text: 'No cross-border transfer of personal data takes place: the data is processed and stored in the Russian Federation.',
        },
      ],
    },
    {
      id: 'term',
      title: 'Term and withdrawal',
      blocks: [
        {
          type: 'paragraph',
          text: 'This consent is valid until the purpose is achieved, but no longer than 1 year after my last contact with the Operator, or until withdrawn.',
        },
        {
          type: 'paragraph',
          text: [
            'I may withdraw consent at any time by emailing ',
            email,
            '. After withdrawal, the Operator stops processing and destroys the data within 30 days, unless another legal ground applies under the law or a contract with me.',
          ],
        },
      ],
    },
    {
      id: 'policy',
      title: 'Privacy Policy',
      blocks: [
        {
          type: 'paragraph',
          text: [
            'Processing conditions, security measures and my rights are described in detail in the ',
            { text: 'Privacy Policy', href: '/privacy_policy' },
            '. I confirm that I am over 18.',
          ],
        },
      ],
    },
  ],
};
