export const PROFILE_META = {
  name: 'Billy Sean TJ',
  role: 'Senior Backend Developer',
  company: 'Jiwa Group (Janji Jiwa)',
  location: 'Indonesia (Hybrid)',
  period: 'May 2022 – May 2023',
};

export const INTERACTIVE_ITEMS = {
  mug: {
    id: 'mug',
    label: 'Coffee Mug',
    shortLabel: 'Coffee Mug',
    category: 'Analytics & Compliance',
    title: 'Mobile Analytics & Data Compliance',
    subtitle: 'GA4 & Firebase Analytics foundations with structured, compliant customer data collection',
    summary:
      'Implemented Google Analytics 4 and Firebase Analytics across Jiwa Group’s consumer mobile apps—capturing customer journeys and preferences while establishing clean, compliant data standards.',
    highlights: [
      'Implemented GA4 and Firebase Analytics for consumer mobile applications.',
      'Captured end-to-end customer journeys and user coffee preferences cleanly.',
      'Authored analytics implementation guides to keep event tracking consistent and compliant.',
    ],
    tags: ['Google Analytics 4', 'Firebase Analytics', 'Data Compliance', 'Event Standards'],
    focusOffset: { x: -0.52, y: 1.08, z: 0.36 },
    cameraOffset: { x: -1.15, y: 1.72, z: 2.35 },
  },
  laptop: {
    id: 'laptop',
    label: 'Laptop',
    shortLabel: 'Laptop',
    category: 'Microservices & Tracking',
    title: 'NestJS Microservices & Codebase Tracking',
    subtitle: 'Event-driven backend services & direct tracking integration with the app team',
    summary:
      'Built resilient backend microservices with NestJS and RabbitMQ while partnering with the app engineering team to integrate analytics tracking directly into the production codebase.',
    highlights: [
      'Built scalable backend microservices powered by NestJS and RabbitMQ.',
      'Integrated analytics tracking directly into the application codebase with the app team.',
      'Documented tracking specs and implementation guides for reliable engineering handoffs.',
    ],
    tags: ['NestJS', 'RabbitMQ', 'Microservices', 'Codebase Tracking', 'Implementation Guides'],
    focusOffset: { x: 0.25, y: 1.12, z: 0.12 },
    cameraOffset: { x: 0.85, y: 1.85, z: 2.45 },
  },
  whiteboard: {
    id: 'whiteboard',
    label: 'Whiteboard',
    shortLabel: 'Whiteboard',
    category: 'System Infrastructure & Data Architecture',
    title: 'System Infra & Regional Taste Data Architecture',
    subtitle: 'Blueprinting backend microservices alongside area-based user taste preference collection',
    summary:
      'Mapped out Jiwa Group’s system infrastructure on the left (mobile apps, NestJS microservices, RabbitMQ queues & databases) and data architecture on the right to collect user coffee taste preferences by area.',
    highlights: [
      'Designed decoupled system infrastructure with NestJS services, RabbitMQ queues, and resilient storage.',
      'Architected regional event collection via GA4 & Firebase to capture user taste preferences by area.',
      'Structured compliant, area-aware preference profiles as a clean foundation before future marketing.',
    ],
    tags: ['System Infrastructure', 'Data Architecture', 'Taste by Area', 'NestJS', 'RabbitMQ'],
    focusOffset: { x: 0.0, y: 1.88, z: -1.42 },
    cameraOffset: { x: 0.0, y: 2.02, z: 2.55 },
  },
};

export const ITEM_ORDER = ['mug', 'laptop', 'whiteboard'];
