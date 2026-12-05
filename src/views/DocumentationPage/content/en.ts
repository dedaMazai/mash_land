import { CERTIFICATE_PATH } from '@/src/shared/config';
import type { DocumentationContent } from './types';

export const documentationEn: DocumentationContent = {
  systems: {
    platform: {
      slug: 'platform',
      code: 'PDP',
      name: 'Platform: web and server',
      lead: 'The platform core and its modules: tenders, construction control, acceptance, deals, AI agent and warranty. Buyer, contractor and management company accounts work on the web.',
      mapHash: 'works',
      documents: [
        {
          id: 'platform-spec',
          kind: 'spec',
          title: 'Functional specification',
          summary: 'Purpose of the platform, the core and modules, roles and permissions, integrations and environment requirements.',
          outline: [
            'Purpose and scope',
            'Platform core: object structure, unit grid, plans, roles',
            'Modules: tenders, construction control, acceptance, deals, AI agent, warranty',
            'Permission model: global and project roles, record-level rights',
            'Integrations and their licensing',
          ],
        },
        {
          id: 'platform-manual',
          kind: 'manual',
          title: 'User guide',
          summary: 'Employees on the web: remarks, inspection and acceptance procedures, deals, tenders, approvals, chat.',
          outline: [
            'Sign-in, profile, substitutions and notifications',
            'Object structure and the unit grid',
            'Remarks and checklist procedures',
            'Deals and the buyer account',
            'Tenders, offer analysis and the contractor account',
          ],
        },
        {
          id: 'platform-certificate',
          kind: 'overview',
          title: 'Software registration certificate',
          summary: 'Certificate of state registration of the computer program No. 2025619421 “Pioneer Digital Platform”.',
          outline: [],
          file: CERTIFICATE_PATH,
        },
      ],
      modules: [
        {
          title: 'Construction',
          items: ['Construction control: remarks, incoming and acceptance inspections, revisions', 'Work schedule, structure, cumulative report'],
        },
        {
          title: 'Handover',
          items: ['Internal, client and management company acceptance', 'Deals, bookings, payments, buyer documents'],
        },
        {
          title: 'Procurement and management',
          items: ['Tenders, bills of quantities, offer analysis, accreditation', 'Dashboards, penalty risks, AI assistant'],
        },
      ],
    },
    mobile: {
      slug: 'mobile',
      code: 'APP',
      name: 'Mobile app for employees',
      lead: 'A native client for iOS 15+ and Android 10+: the same permissions, statuses and rules as on the web, and offline work on site.',
      mapHash: 'mobile',
      documents: [
        {
          id: 'mobile-manual',
          kind: 'manual',
          title: 'Mobile app user guide',
          summary: 'Remarks with photos and plan points, acceptance checklists, offline mode and synchronisation.',
          outline: [
            'Installation, sign-in, PIN and biometrics',
            'Remarks: annotated photos, voice input, plan points',
            'Acceptance and inspection checklists',
            'Working offline and the sync screen',
            'Push notifications and card links',
          ],
        },
      ],
      modules: [
        {
          title: 'Offline',
          items: ['Remarks and acceptance without a network', 'A change queue sent in the right order', 'Retries without duplicates'],
        },
        {
          title: 'Security',
          items: ['Encrypted local database', 'PIN, biometrics, auto-lock', 'Personal data masking'],
        },
      ],
    },
    delivery: {
      slug: 'delivery',
      code: 'OPS',
      name: 'Installation and licensing',
      lead: "The platform is installed on the customer's servers. Update and rollback take one command, images are signed, and the licence only limits the set of modules.",
      mapHash: 'control',
      documents: [
        {
          id: 'delivery-install',
          kind: 'manual',
          title: 'Installation and update guide',
          summary: 'Deployment kit, configuration, installation, update and rollback.',
          outline: [
            'Server and network requirements',
            'Deployment kit and configuration',
            'Install, update and roll back',
            "File storage: the customer's S3 or built-in",
            'Image signature check and release contents (SBOM)',
          ],
        },
        {
          id: 'delivery-license',
          kind: 'overview',
          title: 'Licensing and the licence server',
          summary: 'How the licence key and online confirmation work, and which data does (not) go to the licence server.',
          outline: [
            'Key: term, modules and integrations',
            'Online confirmation and grace period',
            'Five request fields: identifiers and version',
            'Changing modules without losing data',
          ],
        },
      ],
      modules: [
        {
          title: 'Delivery',
          items: ['Docker, signed images', 'One-command update and rollback', 'Documentation, CHANGELOG and SBOM in the bundle'],
        },
        {
          title: 'Data protection',
          items: ['Personal data encryption (AES-256) and TDE', 'Request log and file access audit', "Local AI models inside the customer's contour"],
        },
      ],
    },
  },
  procurement: [
    {
      id: 'procurement-certificate',
      kind: 'procurement',
      title: 'Certificate No. 2025619421',
      summary: 'Certificate of state registration of the computer program “Pioneer Digital Platform”.',
      outline: [],
      file: CERTIFICATE_PATH,
    },
    {
      id: 'procurement-lifecycle',
      kind: 'procurement',
      title: 'Lifecycle process description',
      summary: 'How the platform is maintained and developed: releases, fixes, support and training.',
      outline: [],
    },
  ],
};
