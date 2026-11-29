import { OPERATOR } from '@/src/shared/config';
import type { LegalDocument } from '@/src/shared/lib/legal';

const email = { text: OPERATOR.email, href: `mailto:${OPERATOR.email}` };

export const privacyPolicyEn: LegalDocument = {
  title: 'Privacy Policy',
  lead: 'Our policy on personal data processing: what data we receive through cd-it.ru, why, on what legal basis, who we share it with and how you can control it.',
  translationNote: 'This is a translation of the Russian-language Policy provided for convenience. In case of any discrepancy, the Russian version prevails.',
  summary: {
    title: 'In short',
    items: [
      'Through the form we receive only what you type in: name, email, company, message and selected topics. We do not collect phone numbers or documents through the site.',
      'We use this data to reply to your request and discuss the project. We do not send marketing emails and never sell data.',
      'Analytics (Yandex Metrica) is switched on only after you click “Accept” in the banner. You can change your choice at any time.',
      'Your data stays in Russia: requests arrive in a Mail.ru mailbox, analytics is Yandex Metrica. The full list of services is in section 6.',
      [
        'To find out what we store, correct or delete it, or withdraw consent, just email ',
        email,
        '. We reply within 10 business days.',
      ],
    ],
  },
  sections: [
    {
      id: 'general',
      title: 'General provisions',
      blocks: [
        {
          type: 'paragraph',
          text: 'This Personal Data Processing Policy (the “Policy”) is adopted pursuant to clause 2, part 1, article 18.1 of Russian Federal Law No. 152-FZ “On Personal Data” of 27 July 2006 (the “Law”) and sets out how personal data is processed and protected.',
        },
        {
          type: 'paragraph',
          text: [
            'The personal data operator (the “Operator”, “we”) is ',
            { strong: OPERATOR.fullNameEn },
            `, Taxpayer ID (INN) ${OPERATOR.inn}, Primary State Registration Number (OGRNIP) ${OPERATOR.ogrnip}, ${OPERATOR.regionEn}. Contact email for personal data matters: `,
            email,
            '.',
          ],
        },
        {
          type: 'paragraph',
          text: `The Policy applies to all personal data the Operator receives from visitors to ${OPERATOR.site} and its subdomains (the “Site”) and from persons contacting the Operator via the contacts listed on the Site. It does not apply to third-party websites linked from the Site.`,
        },
        {
          type: 'paragraph',
          text: 'The Operator personally is responsible for organising personal data processing. The Policy is publicly available on the Site as required by part 2, article 18.1 of the Law.',
        },
        {
          type: 'paragraph',
          text: [
            'Consent to personal data processing when submitting a request is given as a separate document — the ',
            { text: 'Consent to Personal Data Processing', href: '/personal_data_consent' },
            '.',
          ],
        },
      ],
    },
    {
      id: 'terms',
      title: 'Definitions',
      blocks: [
        {
          type: 'definitions',
          items: [
            {
              term: 'Personal data',
              text: 'any information relating directly or indirectly to an identified or identifiable natural person (data subject).',
            },
            {
              term: 'Processing',
              text: 'any operation performed on personal data, with or without automation: collection, recording, systematisation, accumulation, storage, clarification (updating, modification), retrieval, use, transfer (provision, access), depersonalisation, blocking, erasure, destruction.',
            },
            {
              term: 'Cross-border transfer',
              text: 'transfer of personal data to the territory of a foreign state, to a foreign authority, or to a foreign natural or legal person.',
            },
            {
              term: 'Cookie',
              text: 'a small piece of data that the Site or a third-party service stores in the user’s browser. Similar technologies include localStorage and analytics counters.',
            },
            {
              term: 'User',
              text: 'a natural person visiting the Site or contacting the Operator through it.',
            },
          ],
        },
        {
          type: 'paragraph',
          text: 'Other terms have the meanings given to them in the Law.',
        },
      ],
    },
    {
      id: 'principles',
      title: 'Principles and legal grounds',
      blocks: [
        {
          type: 'paragraph',
          text: 'Processing is lawful and fair and is limited to specific, predetermined purposes. Only data relevant to those purposes is processed, and its content and volume are not excessive. Databases processed for incompatible purposes are not combined.',
        },
        {
          type: 'paragraph',
          text: 'The legal grounds for processing are:',
        },
        {
          type: 'list',
          items: [
            'the data subject’s consent — clause 1, part 1, article 6 of the Law;',
            'the need to enter into a contract at the data subject’s request, or to perform a contract to which the data subject is a party — clause 5, part 1, article 6;',
            'compliance with the Operator’s legal obligations (tax and accounting) — clause 2, part 1, article 6;',
            'the Operator’s legitimate interests (protecting the Site from spam and attacks), provided the data subject’s rights and freedoms are not infringed — clause 7, part 1, article 6.',
          ],
        },
        {
          type: 'paragraph',
          text: 'The Operator does not process special categories of personal data (race, nationality, political views, religious beliefs, health, intimate life) or biometric data. No decisions producing legal effects for the data subject are made solely on the basis of automated processing.',
        },
      ],
    },
    {
      id: 'purposes',
      title: 'Purposes, data, legal grounds and retention',
      blocks: [
        {
          type: 'paragraph',
          text: 'For each purpose we define the data, the legal ground and the retention period.',
        },
        {
          type: 'table',
          caption: 'Purposes and conditions of personal data processing',
          columns: ['Purpose', 'Data', 'Legal ground', 'Retention'],
          rows: [
            [
              'Handling a request submitted through the Site form and contacting the user about it',
              'Name, email address, company name (optional), message text, selected topics; date and time of consent, sender’s IP address',
              'Consent (cl. 1, pt. 1, art. 6)',
              'Until the purpose is achieved and for 1 year after the last contact, or until consent is withdrawn — whichever comes first',
            ],
            [
              'Preparing, concluding and performing a services contract',
              'Full name, contact details, position, business details (for sole proprietors and company representatives), project correspondence',
              'Contract (cl. 5), law (cl. 2, pt. 1, art. 6)',
              'Term of the contract and 5 years after the end of the year of its performance (art. 29 of Federal Law No. 402-FZ, art. 23 of the Tax Code)',
            ],
            [
              'Analysing traffic and improving the Site',
              'Cookie identifiers, IP address, browser and device details, referrer, pages viewed, on-site actions, Webvisor session recordings (without form field contents)',
              'Consent via the cookie banner (cl. 1, pt. 1, art. 6)',
              'Until consent is withdrawn; within Yandex Metrica — according to its retention settings, but no longer than 14 months',
            ],
            [
              'Protecting the contact form from spam and automated submissions',
              'IP address, technical browser details, Yandex SmartCaptcha check result',
              'Legitimate interest (cl. 7, pt. 1, art. 6)',
              'For the duration of the check; rate-limiting data is kept in memory for no longer than 1 minute',
            ],
            [
              'Ensuring Site operation and security',
              'IP address, request date and time, requested URL, browser details (web server logs)',
              'Legitimate interest (cl. 7, pt. 1, art. 6)',
              'No longer than 30 days',
            ],
          ],
        },
        {
          type: 'paragraph',
          text: 'If you contact us via Telegram, VK or by phone, we receive the data you provide or that is visible in your messenger profile (name, username, messages) and process it for the same purpose and period as a Site request. Processing inside messengers is carried out by their owners under their own rules.',
        },
        {
          type: 'paragraph',
          text: 'The Operator does not send advertising or newsletters and does not use the data for direct marketing without separate consent.',
        },
        {
          type: 'paragraph',
          text: 'The user is responsible for the accuracy of the data provided. By including third parties’ data in a request (for example, colleagues), the user confirms they are entitled to share it.',
        },
      ],
    },
    {
      id: 'processing',
      title: 'Processing procedure',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Operator carries out mixed processing (automated and non-automated) and performs the following operations: collection, recording, systematisation, accumulation, storage, clarification (updating, modification), retrieval, use, transfer (provision, access), blocking, erasure, destruction.',
        },
        {
          type: 'paragraph',
          text: 'In accordance with part 5, article 18 of the Law, recording, systematisation, accumulation, storage, clarification and retrieval of personal data of Russian citizens are carried out using databases located in the Russian Federation: the Site’s servers and the Operator’s Mail.ru mailbox.',
        },
        {
          type: 'paragraph',
          text: 'Processing stops and data is destroyed when the purposes are achieved, the retention period expires, consent is withdrawn (unless another legal ground applies), unlawful processing is detected, or the Operator ceases its activities.',
        },
      ],
    },
    {
      id: 'recipients',
      title: 'Data sharing and processors',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Operator does not sell personal data or share it with third parties for their own purposes. To run the Site, the Operator uses the following providers, who process data on the Operator’s behalf or as part of the services they provide:',
        },
        {
          type: 'table',
          caption: 'Recipients of personal data',
          columns: ['Recipient', 'Purpose', 'Data', 'Location'],
          rows: [
            [
              'Yandex LLC (INN 7736207543)',
              'Yandex Metrica and Webvisor — analytics; Yandex SmartCaptcha — spam protection',
              'Cookie identifiers, IP address, browser details and on-site actions',
              'Russia',
            ],
            [
              'VK LLC (INN 7743001840)',
              'Mail.ru email service — sending Site requests, receiving and storing requests and correspondence',
              'Request data and correspondence',
              'Russia',
            ],
            [
              'Site hosting provider',
              'Hosting the Site and web server logs',
              'Technical request data',
              'Russia',
            ],
          ],
        },
        {
          type: 'paragraph',
          text: 'Processors acting on the Operator’s behalf must comply with the principles and rules of the Law and ensure the confidentiality and security of the data.',
        },
        {
          type: 'paragraph',
          text: 'Personal data may be disclosed to public authorities, courts and other authorised persons only in the cases and manner provided by Russian law.',
        },
      ],
    },
    {
      id: 'cross-border',
      title: 'Cross-border transfer',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Operator does not transfer personal data across borders: all services processing data on the Operator’s behalf store it in the Russian Federation.',
        },
        {
          type: 'paragraph',
          text: 'Replies are sent to the email address you provided. If that address is served by a foreign email provider, or if you contact us via a messenger owned by a foreign company, messages are delivered through such services at your choice and under their owners’ terms.',
        },
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and similar technologies',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Site uses strictly necessary technologies, without which it cannot work properly, and analytics technologies — only with your consent. Analytics counters are not loaded until you click “Accept” in the banner.',
        },
        {
          type: 'table',
          caption: 'Cookies and browser storage used',
          columns: ['Name', 'Provider', 'Purpose', 'Type and lifetime'],
          rows: [
            ['cookie-consent (localStorage)', OPERATOR.site, 'Remembers your choice in the cookie banner', 'Necessary · until browser data is cleared'],
            ['theme (localStorage)', OPERATOR.site, 'Remembers light or dark theme', 'Necessary · until browser data is cleared'],
            ['NEXT_LOCALE', OPERATOR.site, 'Remembers the selected language', 'Necessary · until the browser is closed'],
            ['SmartCaptcha service data', 'Yandex LLC', 'Checking that a human submits the form', 'Necessary · for the duration of the check'],
            ['_ym_uid, _ym_d, _ym_isad, _ym_visorc, etc.', 'Yandex LLC', 'Yandex Metrica and Webvisor: visit statistics, click map, session recordings', 'Analytics · up to 1 year'],
          ],
        },
        {
          type: 'paragraph',
          text: 'You can change your choice at any time via the “Cookie settings” link in the Site footer. You can delete stored cookies and block them in your browser settings. Disabling necessary technologies may break the Site.',
        },
        {
          type: 'paragraph',
          text: 'Webvisor recordings do not capture the contents of the contact form fields.',
        },
      ],
    },
    {
      id: 'security',
      title: 'Security measures',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Operator takes the legal, organisational and technical measures required by articles 18.1 and 19 of the Law, including:',
        },
        {
          type: 'list',
          items: [
            'data between the browser and the Site is transmitted only over HTTPS (TLS);',
            'only the Operator has access to the mailbox and the accounts of the services used;',
            'request data is not stored in a Site database — it is delivered straight to the Operator’s mailbox;',
            'form rate limiting, request origin checks and protection against automated submissions;',
            'contact form field contents are excluded from Webvisor recordings;',
            'monitoring compliance with the Law and this Policy, recording and investigating incidents.',
          ],
        },
      ],
    },
    {
      id: 'rights',
      title: 'Your rights and how to exercise them',
      blocks: [
        {
          type: 'paragraph',
          text: 'Under articles 14–17 and 21 of the Law, you have the right to:',
        },
        {
          type: 'list',
          items: [
            'obtain information about the processing of your data: confirmation of processing, legal grounds and purposes, the data processed, retention periods, recipients and cross-border transfers;',
            'demand that your data be clarified, blocked or destroyed if it is incomplete, outdated, inaccurate, unlawfully obtained or not needed for the stated purpose;',
            'withdraw your consent to processing;',
            'demand that processing be stopped;',
            'appeal the Operator’s actions or inaction to Roskomnadzor or a court.',
          ],
        },
        {
          type: 'paragraph',
          text: [
            'Send your request to ',
            email,
            '. Under part 3, article 14 of the Law, a request must contain your full name, information confirming your relationship with the Operator (for example, the email address used for the request and the approximate date) and your signature. Electronic requests are signed with an electronic signature; we also consider emails sent from the address used in the request if they allow us to reliably identify you.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Response times:',
        },
        {
          type: 'list',
          items: [
            'providing information — within 10 business days of receipt; may be extended by up to 5 business days with a reasoned notice;',
            'correcting inaccurate data — within 7 business days of receiving supporting information;',
            'stopping processing at your request — within 10 business days (extendable by 5 business days), except in the cases set out in clauses 2–11, part 1, article 6 of the Law;',
            'stopping processing and destroying data after consent is withdrawn — within 30 days, unless another legal ground applies.',
          ],
        },
      ],
    },
    {
      id: 'incidents',
      title: 'Incidents and data destruction',
      blocks: [
        {
          type: 'paragraph',
          text: 'In the event of an unlawful or accidental transfer of personal data that infringes data subjects’ rights, the Operator notifies Roskomnadzor within 24 hours of detection and reports the results of its internal investigation within 72 hours (part 3.1, article 21 of the Law).',
        },
        {
          type: 'paragraph',
          text: 'Data is destroyed by irreversibly deleting emails and records. Destruction is documented in accordance with Roskomnadzor Order No. 179 of 28 October 2022.',
        },
      ],
    },
    {
      id: 'minors',
      title: 'Children’s data',
      blocks: [
        {
          type: 'paragraph',
          text: [
            'The Site and the Operator’s services are intended for persons over 18. The Operator does not knowingly collect data from minors. If you believe a minor has provided us with their data, email ',
            email,
            ' and we will delete it.',
          ],
        },
      ],
    },
    {
      id: 'changes',
      title: 'Changes to this Policy',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Operator may amend this Policy, including when the law or the scope of processed data changes. A new version takes effect on the date stated in its header and is published on this page. Changes do not reduce your rights without your consent. If changes require new consent (for example, new processing purposes), we will ask for it separately.',
        },
      ],
    },
    {
      id: 'contacts',
      title: 'Operator contacts',
      blocks: [
        {
          type: 'paragraph',
          text: [
            { strong: OPERATOR.fullNameEn },
            `. INN ${OPERATOR.inn}, OGRNIP ${OPERATOR.ogrnip}. ${OPERATOR.regionEn}.`,
          ],
        },
        {
          type: 'paragraph',
          text: ['Email for personal data requests: ', email, '.'],
        },
        {
          type: 'paragraph',
          text: [
            'Supervisory authority for the protection of data subjects’ rights — Roskomnadzor: ',
            { text: 'rkn.gov.ru', href: 'https://rkn.gov.ru' },
            '.',
          ],
        },
      ],
    },
  ],
};
