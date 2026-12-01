import type { DocumentationContent } from './types';

export const documentationEn: DocumentationContent = {
  systems: {
    aos: {
      slug: 'aos',
      code: 'AOS',
      name: 'Airport operations information system',
      lead: 'AOS brings together the airport operational database (AODB), resource management, passenger information, simulation and AI forecasting. Every service works with the same up-to-date data.',
      mapHash: 'aodb',
      documents: [
        {
          id: 'aos-spec',
          kind: 'spec',
          title: 'Functional specification',
          summary: 'Purpose of the system, its modules and their functions, integration with airport and third-party systems.',
          outline: [
            'Purpose and scope',
            'AOS modules',
            'Airport operational database (AODB)',
            'Integration with airport and supplier systems',
            'User roles and access control',
          ],
        },
        {
          id: 'aos-assumptions',
          kind: 'manual',
          title: '“Assumptions” module',
          summary: 'Managing assumptions: the parameters and standards that planning, calculations and simulation rely on.',
          outline: [
            'Module purpose',
            'Assumptions catalogue',
            'Creating and editing assumptions',
            'Use in calculations and planning',
            'Change log',
          ],
        },
        {
          id: 'aos-schedule',
          kind: 'manual',
          title: '“Schedule” module',
          summary: 'Seasonal and daily schedule coordination: flight changes, approval with services, data exchange.',
          outline: [
            'Seasonal and daily schedule',
            'Flight changes',
            'Coordination and approval',
            'Import and data exchange',
            'Reports',
          ],
        },
        {
          id: 'aos-dispatch',
          kind: 'manual',
          title: '“Dispatching” module',
          summary: 'The digital apron dispatcher (RMS): assigning vehicles and staff to tasks, travel time calculation, execution control.',
          outline: [
            'Dispatcher workstation',
            'Automatic and manual task assignment',
            'Travel time calculation',
            'Real-time execution control',
            'Field staff mobile app',
          ],
        },
        {
          id: 'aos-simulation',
          kind: 'manual',
          title: '“Simulation” module',
          summary: 'The digital twin: short- and long-term simulation of airport processes down to a single flight.',
          outline: [
            'Simulation scenarios',
            'Horizons from one day to a year and beyond',
            'Single-flight granularity',
            'Comparing scenarios',
            'Exporting results',
          ],
        },
        {
          id: 'aos-informing',
          kind: 'manual',
          title: '“Passenger information” module',
          summary: 'Visual and audio passenger information: rules, templates, flight boards, screens and announcements.',
          outline: [
            'Visual rule editor',
            'Board and screen templates',
            'Audio announcements and AI voice',
            'Publishing and output control',
            'Event log',
          ],
        },
      ],
      modules: [
        {
          title: 'Database and integration (AODB)',
          items: [
            'Collecting, storing and processing airport data',
            'A single source of flight data for every service',
            'Integration of airport and supplier systems',
            'Schedule coordination',
          ],
        },
        {
          title: 'Resource management (RMS)',
          items: [
            'Automatic multi-level optimisation',
            'Travel time to the aircraft',
            'Digital dispatcher and mobile app',
          ],
        },
        {
          title: 'Passenger information',
          items: [
            'No-code rule and template editor',
            'Boards updated within 3 seconds',
            'AI-generated audio announcements',
          ],
        },
        {
          title: 'Simulation and AI forecasting',
          items: [
            'A digital twin a year or more ahead',
            'Single-flight granularity',
            'Forecasts within about 1% of actuals',
          ],
        },
      ],
    },
    gis: {
      slug: 'gis',
      code: 'GIS',
      name: 'Airport geographic information system',
      lead: 'GIS shows airport operations on a map: facilities, vehicle and aircraft movements, aircraft servicing and incidents of any severity.',
      mapHash: 'gis',
      documents: [
        {
          id: 'gis-spec',
          kind: 'spec',
          title: 'Functional specification',
          summary: 'Purpose of the GIS, map layers and objects, monitoring, incident registration and integrations.',
          outline: [
            'Purpose and scope',
            'Base map and layers',
            'Geo-objects and their status',
            'Incident registration and handling',
            'Integration with airport systems',
          ],
        },
        {
          id: 'gis-dispatch',
          kind: 'manual',
          title: '“Dispatching” module',
          summary: 'Monitoring vehicle and aircraft movements on the map and managing aircraft servicing.',
          outline: [
            'Dispatcher workstation',
            'Vehicle and aircraft movements',
            'Aircraft servicing management',
            'Working with incidents',
          ],
        },
        {
          id: 'gis-mobile',
          kind: 'manual',
          title: 'Mobile app',
          summary: 'Working with the map and tasks on a phone or tablet: inspections, recording object status, photos.',
          outline: [
            'Installation and sign-in',
            'Map and object search',
            'Tasks and inspections',
            'Recording issues and photos',
          ],
        },
        {
          id: 'gis-ornithology',
          kind: 'manual',
          title: '“Bird control” module',
          summary: 'Recording the bird situation and bird-strike prevention measures.',
          outline: [
            'Module purpose',
            'Recording observations',
            'Measures and their control',
            'Reports and analytics',
          ],
        },
        {
          id: 'gis-assumptions',
          kind: 'manual',
          title: '“Assumptions” module',
          summary: 'Managing assumptions: the parameters and standards used in calculations and facility control.',
          outline: [
            'Module purpose',
            'Assumptions catalogue',
            'Creating and editing assumptions',
            'Change log',
          ],
        },
      ],
      modules: [
        {
          title: 'Mapping and facilities',
          items: [
            'Creating and visualising geo-objects',
            'Monitoring facility status',
            'Repairs and facility updates',
          ],
        },
        {
          title: 'Movements and servicing',
          items: [
            'Vehicle and aircraft movements',
            'Aircraft servicing management',
            'Incident registration on the map',
          ],
        },
        {
          title: 'Bird control',
          items: ['Recording observations', 'Bird-strike prevention measures'],
        },
      ],
    },
    coreon: {
      slug: 'coreon',
      code: 'Coreon',
      name: 'Operational resource management',
      lead: 'Coreon automates task planning, assignment and monitoring, shifts and resource groups. Business processes are configured without programming.',
      mapHash: 'coreon',
      documents: [
        {
          id: 'coreon-spec',
          kind: 'spec',
          title: 'Functional specification',
          summary: 'Purpose of Coreon, the resource and task model, no-code process configuration, optimisation and integrations.',
          outline: [
            'Purpose and scope',
            'Resources, groups and qualifications',
            'Tasks, priorities and assignment',
            'No-code business process configuration',
            'Integrations: HR, waybills, medical checks, access control',
          ],
        },
        {
          id: 'coreon-assumptions',
          kind: 'manual',
          title: '“Assumptions” module',
          summary: 'Managing assumptions: the standards and parameters used to plan shifts and assign tasks.',
          outline: [
            'Module purpose',
            'Assumptions catalogue',
            'Creating and editing assumptions',
            'Use in planning',
          ],
        },
        {
          id: 'coreon-dispatch',
          kind: 'manual',
          title: '“Dispatching” module',
          summary: 'Assigning and monitoring tasks in real time: Gantt chart, shifts, reassignment when plans change.',
          outline: [
            'Dispatcher workstation',
            'Gantt chart',
            'Qualification-aware assignment',
            'Shift management',
            'Execution audit and reports',
          ],
        },
        {
          id: 'coreon-mobile',
          kind: 'manual',
          title: 'Field staff mobile app',
          summary: 'Receiving tasks, reporting progress and staying in touch with the dispatcher from a phone.',
          outline: [
            'Installation and sign-in',
            'Task feed',
            'Statuses and completion marks',
            'Notifications',
          ],
        },
      ],
      modules: [
        {
          title: 'Planning and assignment',
          items: [
            'Assignment by qualifications and priorities',
            'AI task allocation optimiser',
            'Gantt chart',
          ],
        },
        {
          title: 'Shifts and resources',
          items: [
            'Shifts and resource groups',
            'Workload forecast via the digital twin',
            'Field staff mobile app',
          ],
        },
        {
          title: 'Configuration and integrations',
          items: [
            'No-code business process configuration',
            'Integration with HR, waybills, medical checks and access control',
          ],
        },
      ],
    },
    rosa: {
      slug: 'rosa',
      code: 'ROSA',
      name: 'Airport event registration and handling',
      lead: 'ROSA is a single interface for airport services and airlines during disruptions, irregular operations and adverse weather.',
      mapHash: 'rosa',
      documents: [
        {
          id: 'rosa-overview',
          kind: 'overview',
          title: 'System description and rollout procedure',
          summary: 'What ROSA does, how events, procedures and checklists work, and how the rollout is carried out.',
          outline: [
            'System purpose',
            'Event types and response scenarios',
            'Procedures and checklists library',
            'Roles of airport services and airlines',
            'Rollout stages',
          ],
        },
      ],
      modules: [
        {
          title: 'Event handling',
          items: [
            'A single interface for services and airlines',
            'Real-time event localisation',
            'Monitoring staff actions',
          ],
        },
        {
          title: 'Procedures',
          items: ['Library of events, procedures and checklists', 'A checklist for every situation'],
        },
      ],
    },
  },
  procurement: [
    {
      id: 'procurement-regulation',
      kind: 'procurement',
      title: 'Procurement regulations',
      summary: 'How procurement of goods, works and services is prepared and carried out, procurement methods and supplier requirements.',
      outline: [],
    },
    {
      id: 'procurement-plan',
      kind: 'procurement',
      title: 'Procurement plan',
      summary: 'Goods, works and services Kod Otkrytiya LLC plans to procure in the current year.',
      outline: [],
    },
  ],
};
