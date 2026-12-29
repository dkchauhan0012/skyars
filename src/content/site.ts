export type SectionId = 'home' | 'services' | 'process' | 'about' | 'careers' | 'contact';

export type AppRoutePath =
  | '/'
  | '/services'
  | '/about'
  | '/careers'
  | '/contact'
  | '/privacy'
  | '/software-company-in-bhavnagar';

export interface NavItem {
  id: SectionId;
  label: string;
  href: AppRoutePath;
  sectionAnchor?: `#${string}`;
}

export interface PageMetaConfig {
  path: AppRoutePath | '/404';
  title: string;
  description: string;
  canonicalUrl: string;
  robots?: string;
}

export interface ServiceOffering {
  id: string;
  title: string;
  summary: string;
  benefit: string;
  deliverables: string[];
  typicalScope: string;
  serviceAreaOption: string;
  architectureLayer: string;
  technicalStack: string[];
  suitableFor: string;
  startingRequirements: string;
  operationalSafeguards: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'scoping' | 'architecture' | 'ownership';
}

export interface EngineeringPrinciple {
  code: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  summary: string;
  outcome: string;
}

export type CareerCategory = 'All' | 'Software' | 'Hardware & IoT' | 'AI & Automation';

export interface CareerOpening {
  id: string;
  title: string;
  category: Exclude<CareerCategory, 'All'>;
  location: string;
  engagement: string;
  summary: string;
  focusAreas: string[];
}

export const SITE_META = {
  brandName: 'Skyars',
  tagline: 'We Build Beyond the Bars',
  domain: 'skyars.com',
  baseUrl: 'https://skyars.com',
  email: 'info@skyars.com',
  location: 'Bhavnagar, Gujarat, India',
  heroHeadline: 'Software, connected hardware, and workflow systems built around your business.',
  heroSubheadline:
    'Skyars partners with founders and operating teams to design, build, and maintain reliable web and mobile applications, connected IoT devices, and practical AI-assisted workflows.',
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'services', label: 'Services', href: '/services', sectionAnchor: '#services' },
  { id: 'about', label: 'About', href: '/about', sectionAnchor: '#about' },
  { id: 'careers', label: 'Careers', href: '/careers', sectionAnchor: '#careers' },
  { id: 'contact', label: 'Contact', href: '/contact', sectionAnchor: '#contact' },
] as const;

export const PAGE_METADATA: Record<AppRoutePath | '/404', PageMetaConfig> = {
  '/': {
    path: '/',
    title: 'Skyars — Software, IoT & Applied AI Engineering',
    description:
      'Skyars builds custom web and mobile software, connected IoT hardware systems, and practical AI automation from Bhavnagar, Gujarat.',
    canonicalUrl: 'https://skyars.com/',
    robots: 'index, follow',
  },
  '/software-company-in-bhavnagar': {
    path: '/software-company-in-bhavnagar',
    title: 'Software Company in Bhavnagar, Gujarat — Skyars',
    description:
      'Looking for a software company in Bhavnagar? Skyars builds custom web apps, mobile apps, IoT systems, and AI workflow automation for businesses in Bhavnagar, Gujarat.',
    canonicalUrl: 'https://skyars.com/software-company-in-bhavnagar',
    robots: 'index, follow',
  },
  '/services': {
    path: '/services',
    title: 'Services & Capabilities — Skyars Engineering',
    description:
      'Explore Skyars engineering capabilities across web and mobile product development, connected IoT hardware systems, applied AI workflow automation, and rapid MVP scoping.',
    canonicalUrl: 'https://skyars.com/services',
    robots: 'index, follow',
  },
  '/about': {
    path: '/about',
    title: 'About & Engineering Process — Skyars',
    description:
      'Learn how Skyars architects software, APIs, and embedded hardware under one roof in Bhavnagar, Gujarat—from technical discovery to clean production handover.',
    canonicalUrl: 'https://skyars.com/about',
    robots: 'index, follow',
  },
  '/careers': {
    path: '/careers',
    title: 'Careers & Engineering Internships — Skyars',
    description:
      'Join Skyars in Bhavnagar, Gujarat. View ongoing software, mobile, embedded IoT, and Python automation application tracks for early-career engineers and interns.',
    canonicalUrl: 'https://skyars.com/careers',
    robots: 'index, follow',
  },
  '/contact': {
    path: '/contact',
    title: 'Start a Project Conversation — Skyars',
    description:
      'Discuss your web application, mobile product, connected IoT hardware, or workflow automation project with the Skyars engineering team in Bhavnagar.',
    canonicalUrl: 'https://skyars.com/contact',
    robots: 'index, follow',
  },
  '/privacy': {
    path: '/privacy',
    title: 'Privacy & Data Handling — Skyars',
    description:
      'Review how Skyars handles project inquiry and career application submissions, email forwarding, transient runtime validation, and visitor privacy on skyars.com.',
    canonicalUrl: 'https://skyars.com/privacy',
    robots: 'index, follow',
  },
  '/404': {
    path: '/404',
    title: 'Page Not Found (404) — Skyars',
    description:
      'The requested route could not be found on skyars.com. Return to the Skyars homepage, services, or project inquiry page.',
    canonicalUrl: '',
    robots: 'noindex, nofollow',
  },
};

/**
 * Return route metadata with a self-referencing canonical for the requested
 * Skyars domain. The .com hostname is the canonical domain; legacy .in hosts
 * are expected to redirect permanently at the server/deployment layer.
 */
export function getPageMetadataForHostname(
  meta: PageMetaConfig,
  _hostname: string | undefined
): PageMetaConfig {
  if (!meta.canonicalUrl) return meta;

  const canonicalUrl = new URL(meta.canonicalUrl);

  return {
    ...meta,
    canonicalUrl: `${SITE_META.baseUrl}${canonicalUrl.pathname}`,
  };
}

export const SERVICES: readonly ServiceOffering[] = [
  {
    id: 'web-mobile',
    title: 'Web & Mobile Product Engineering',
    summary:
      'Custom web applications, customer portals, and cross-platform mobile apps designed around clear user journeys and maintainable codebases.',
    benefit:
      'Replace fragmented spreadsheets or legacy tools with a single, well-tested application your team and customers can rely on daily.',
    deliverables: [
      'Responsive web applications and internal operations dashboards',
      'Cross-platform iOS and Android applications (React Native / Flutter)',
      'Backend APIs, relational data modeling, and role-based access control',
    ],
    typicalScope: 'New product builds, portal modernization, and API integrations',
    serviceAreaOption: 'Web & Mobile Application',
    architectureLayer: '01 / INTERFACES & APPLICATION CORE',
    technicalStack: ['React & TypeScript', 'React Native / Flutter', 'Node.js & PostgreSQL', 'REST & GraphQL APIs'],
    suitableFor:
      'Founders launching a customer-facing SaaS or marketplace product, and operations teams replacing manual spreadsheets or disconnected legacy software.',
    startingRequirements:
      'A description of the core user roles, the primary workflow or operational bottleneck to solve, and any existing databases or third-party APIs that must connect.',
    operationalSafeguards:
      'Role-based access controls, validated API schemas, automated database migrations, and staging environment verification before production release.',
  },
  {
    id: 'smart-iot',
    title: 'Connected Hardware & IoT Systems',
    summary:
      'End-to-end engineering connecting embedded microcontrollers and industrial sensors to cloud dashboards and mobile control apps.',
    benefit:
      'Gain direct visibility and control over field equipment, environmental sensors, and smart hardware products without manual data collection.',
    deliverables: [
      'Embedded firmware for ESP32, STM32, and custom microcontroller boards',
      'MQTT, HTTP, and BLE device-to-cloud communication pipelines',
      'Enclosure CAD prototyping and monitoring interfaces',
    ],
    typicalScope: 'Smart product prototypes, sensor networks, and equipment monitoring',
    serviceAreaOption: 'Connected Hardware / IoT System',
    architectureLayer: '03 / PHYSICAL EDGE & TELEMETRY',
    technicalStack: ['ESP32 & STM32 (C / C++)', 'MQTT, Modbus & BLE', 'Sensor Interfacing', 'Enclosure CAD Prototyping'],
    suitableFor:
      'Industrial operators needing machine or environmental telemetry, and hardware-enabled startups building connected devices with companion mobile or web apps.',
    startingRequirements:
      'Target sensors or equipment interfaces (such as Modbus, I2C, UART, or analog inputs), power and connectivity constraints (Wi-Fi, cellular, or BLE), and operating environment details.',
    operationalSafeguards:
      'Local buffering for intermittent connectivity, watchdog recovery timers, authenticated device provisioning, and clear boundaries between prototype hardware and certified mass manufacturing.',
  },
  {
    id: 'ai-automation',
    title: 'Applied AI & Workflow Automation',
    summary:
      'Practical software automation, document extraction pipelines, and LLM-assisted tools integrated directly into your existing business software.',
    benefit:
      'Reduce repetitive manual data entry, triage, and reporting so your staff can focus on higher-judgment work.',
    deliverables: [
      'Automated data pipelines, webhook integrations, and scheduled jobs',
      'Document parsing, classification, and internal knowledge search tools',
      'Custom Python and TypeScript integration services with audit logging',
    ],
    typicalScope: 'Back-office automation, internal search tools, and API orchestration',
    serviceAreaOption: 'Applied AI & Workflow Automation',
    architectureLayer: '02 / INTELLIGENCE & WORKFLOWS',
    technicalStack: ['Python & FastAPI', 'Document OCR & Parsing', 'Webhook Orchestration', 'Structured LLM Pipelines'],
    suitableFor:
      'Teams handling high volumes of structured or semi-structured documents (invoices, logs, intake forms), repetitive multi-system data entry, or internal knowledge lookup.',
    startingRequirements:
      'Representative sample documents or data payloads, the current manual step-by-step workflow, and the accuracy or review threshold required before an action is committed.',
    operationalSafeguards:
      'Deterministic schema validation around LLM outputs, human-in-the-loop review queues for low-confidence extractions, and full audit logging of automated actions.',
  },
  {
    id: 'mvp-scoping',
    title: 'Product Scoping & Rapid Prototyping',
    summary:
      'Focused technical discovery and working MVPs built to validate product assumptions with real users before committing to a larger rollout.',
    benefit:
      'Clarify technical feasibility, architecture trade-offs, and delivery milestones early so your budget goes toward proven priorities.',
    deliverables: [
      'System architecture specification and database schema design',
      'Clickable UI workflows and core-feature functional MVP',
      'Deployment setup, source repository handover, and technical documentation',
    ],
    typicalScope: 'Early-stage founder MVPs, proof-of-concept builds, and technical audits',
    serviceAreaOption: 'Product Scoping / Rapid Prototype',
    architectureLayer: '04 / ARCHITECTURE & VALIDATION',
    technicalStack: ['System Architecture Specs', 'Relational Schema Design', 'Functional MVP Delivery', 'Runbook & Code Handover'],
    suitableFor:
      'Early-stage founders validating a new product concept, or established businesses evaluating technical feasibility before committing to a multi-month build.',
    startingRequirements:
      'The core problem statement, target user persona, and the single most important hypothesis or workflow the prototype needs to prove.',
    operationalSafeguards:
      'Production-grade repository foundations rather than throwaway no-code prototypes, explicit milestone boundaries, and written architecture trade-off documentation.',
  },
] as const;

export const ENGINEERING_FAQS: readonly FaqItem[] = [
  {
    id: 'faq-incomplete-specs',
    category: 'scoping',
    question: 'Do we need a finished technical specification before contacting Skyars?',
    answer:
      'No. Many engagements begin with an operational problem or rough product concept. During our initial Scope & Technical Discovery phase, we work directly with you to define user roles, data models, hardware interfaces, and a phased milestone plan before production development starts.',
  },
  {
    id: 'faq-code-ownership',
    category: 'ownership',
    question: 'Who owns the source code, firmware, and documentation after delivery?',
    answer:
      'You retain full ownership of the custom application code, database schemas, embedded firmware, and technical documentation produced for your engagement. Every delivery includes clean Git repository handover, environment configuration guides, and operational runbooks with no proprietary vendor lock-in.',
  },
  {
    id: 'faq-software-plus-hardware',
    category: 'architecture',
    question: 'Can Skyars build both the embedded IoT device firmware and the cloud/mobile application?',
    answer:
      'Yes. Our team in Bhavnagar architects microcontroller firmware (such as ESP32 and STM32 in C/C++), telemetry protocols (MQTT, HTTP, BLE, Modbus), backend APIs, and web or mobile dashboards together under one roof so hardware-to-cloud integration boundaries are tested end-to-end.',
  },
  {
    id: 'faq-ai-reliability',
    category: 'architecture',
    question: 'How do you prevent errors or hallucinations in AI-assisted business workflows?',
    answer:
      'We treat language models as bounded components inside deterministic software pipelines. Every AI workflow uses strict output schema validation, confidence checks, audit logging, and human-in-the-loop review states for high-impact business records rather than unverified autonomous actions.',
  },
  {
    id: 'faq-collaboration-model',
    category: 'scoping',
    question: 'How does communication work during an active engineering engagement?',
    answer:
      'You communicate directly with the engineers building your system rather than through intermediaries. We work in structured milestones with regular working demos deployed to a staging environment so you can inspect progress and provide feedback continuously.',
  },
] as const;

export const BHAVNAGAR_FAQS: readonly FaqItem[] = [
  {
    id: 'faq-bhavnagar-location',
    category: 'scoping',
    question: 'Where is Skyars located in Bhavnagar?',
    answer:
      'Skyars is based in Bhavnagar, Gujarat, India. We work with clients in Bhavnagar and across Saurashtra and Gujarat, and remotely with teams elsewhere in India and abroad. You can reach the team at info@skyars.com to set up a meeting.',
  },
  {
    id: 'faq-bhavnagar-cost',
    category: 'scoping',
    question: 'How much does a software project cost in Bhavnagar?',
    answer:
      'Cost depends on scope. After an initial scoping discussion we send a written scope, milestone plan, and clear estimate for your project. Engagements usually start as a focused prototype, a full product build, or an ongoing engineering partnership.',
  },
  {
    id: 'faq-bhavnagar-timeline',
    category: 'scoping',
    question: 'How long does it take to build a web or mobile app?',
    answer:
      'A small MVP usually takes four to eight weeks. Larger products run in milestones over several months. You see working builds on a staging link after every milestone, so progress is visible from the first weeks.',
  },
  {
    id: 'faq-bhavnagar-software-hardware',
    category: 'architecture',
    question: 'Can Skyars build both the software and the connected hardware?',
    answer:
      'Yes. Our team in Bhavnagar builds microcontroller firmware (such as ESP32 and STM32), sensor telemetry, backend APIs, and the web or mobile dashboards together under one roof, so the hardware-to-cloud integration is tested end to end.',
  },
  {
    id: 'faq-bhavnagar-ownership',
    category: 'ownership',
    question: 'Who owns the source code after delivery?',
    answer:
      'You do. Every engagement includes clean Git repository handover, environment configuration guides, and operational runbooks. Your application code, firmware, and documentation remain yours with no vendor lock-in.',
  },
] as const;

export const ENGINEERING_PRINCIPLES: readonly EngineeringPrinciple[] = [
  {
    code: '01',
    title: 'Direct Engineer-to-Operator Communication',
    description:
      'You speak directly with the engineers designing your database schema, writing your firmware, and building your UI—never through layers of account managers.',
  },
  {
    code: '02',
    title: 'Screen, Server, and Hardware Under One Roof',
    description:
      'Because we build web portals, backend APIs, and embedded microcontroller firmware together in Bhavnagar, integration boundaries are solved before they become bottlenecks.',
  },
  {
    code: '03',
    title: 'Full Source Ownership & Clean Handover',
    description:
      'Every engagement includes clean repository structure, environment setup documentation, and operational runbooks so your team is never locked into proprietary black boxes.',
  },
] as const;

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    stepNumber: '01',
    title: 'Scope & Technical Discovery',
    summary:
      'We start by reviewing your current workflow, business goals, and technical constraints. Together we define what needs to be built first and what can wait.',
    outcome: 'Written scope document, architecture outline, and milestone plan.',
  },
  {
    stepNumber: '02',
    title: 'System & Interface Design',
    summary:
      'Before writing production code, we map out data models, API contracts, hardware interfaces, and screen flows so every edge case is addressed early.',
    outcome: 'Approved data schema, screen layouts, and integration specification.',
  },
  {
    stepNumber: '03',
    title: 'Iterative Engineering',
    summary:
      'We build in structured milestones with regular working demos on a staging environment. You see real software progress and can give direct feedback throughout.',
    outcome: 'Tested application code, automated checks, and staging deployments.',
  },
  {
    stepNumber: '04',
    title: 'Launch & Clean Handover',
    summary:
      'We deploy to your production environment, verify operational readiness, and provide clear documentation—whether we continue supporting you or hand off to your in-house team.',
    outcome: 'Production release, repository ownership, and operational runbook.',
  },
] as const;

export const CAREER_CATEGORIES: readonly CareerCategory[] = [
  'All',
  'Software',
  'Hardware & IoT',
  'AI & Automation',
] as const;

export const CAREER_OPENINGS: readonly CareerOpening[] = [
  {
    id: 'fullstack-web-intern',
    title: 'Full-Stack Web Engineering Intern / Junior Developer',
    category: 'Software',
    location: 'Bhavnagar, Gujarat (On-site / Hybrid)',
    engagement: 'Internship / Early-Career Track',
    summary:
      'Work alongside our engineering team to build responsive React/TypeScript interfaces, REST APIs, and relational database schemas for client and internal projects.',
    focusAreas: ['React & TypeScript', 'Node.js & PostgreSQL', 'HTML/CSS Accessibility'],
  },
  {
    id: 'mobile-app-intern',
    title: 'Cross-Platform Mobile Development Intern',
    category: 'Software',
    location: 'Bhavnagar, Gujarat (On-site / Hybrid)',
    engagement: 'Internship / Early-Career Track',
    summary:
      'Contribute to iOS and Android client applications, offline state handling, and hardware companion apps.',
    focusAreas: ['React Native or Flutter', 'REST & BLE Integration', 'Mobile UI Polish'],
  },
  {
    id: 'iot-embedded-intern',
    title: 'IoT & Embedded Systems Intern',
    category: 'Hardware & IoT',
    location: 'Bhavnagar, Gujarat (On-site)',
    engagement: 'Internship / Practical Lab Track',
    summary:
      'Assist in prototyping microcontroller firmware, sensor interfacing, enclosure layouts, and MQTT device communication.',
    focusAreas: ['ESP32 / Arduino / C++', 'Sensor Interfacing & PCB Basics', 'MQTT & Serial Debugging'],
  },
  {
    id: 'python-automation-intern',
    title: 'Python & Workflow Automation Intern',
    category: 'AI & Automation',
    location: 'Bhavnagar, Gujarat (On-site / Hybrid)',
    engagement: 'Internship / Early-Career Track',
    summary:
      'Build data processing scripts, API connectors, and practical LLM workflow utilities with clear validation and testing.',
    focusAreas: ['Python & FastAPI', 'API & Webhook Integration', 'Structured Data Extraction'],
  },
] as const;

export const SERVICE_AREA_OPTIONS = [
  'Web & Mobile Application',
  'Connected Hardware / IoT System',
  'Applied AI & Workflow Automation',
  'Product Scoping / Rapid Prototype',
  'General Technical Consultation',
] as const;

export const BUDGET_OPTIONS = [
  'To be discussed after initial scoping',
  'Focused Prototype / Small Engagement',
  'Full Product Build',
  'Ongoing Engineering Partnership',
] as const;

export const TIMELINE_OPTIONS = [
  'Exploring options / Flexible',
  'Starting within 2–4 weeks',
  'Immediate priority',
] as const;
