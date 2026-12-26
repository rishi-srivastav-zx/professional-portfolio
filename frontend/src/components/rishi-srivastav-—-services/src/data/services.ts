export type ServiceVisualType =
  | 'website'
  | 'fullstack'
  | 'frontend'
  | 'backend'
  | 'dashboard'
  | 'redesign'
  | 'performance'
  | 'maintenance';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  capabilities: string[];
  tools: string[];
  visualType: ServiceVisualType;
  relatedProjectSlugs: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'website-development',
    number: '01',
    title: 'Website Development',
    shortTitle: 'Websites',
    summary: 'Structured, responsive websites built for clarity and lasting usability.',
    description:
      'From focused landing pages to multi-page business and portfolio sites, each website is built with semantic markup, deliberate typography, and seamless responsiveness across desktop, tablet, and mobile screens.',
    capabilities: [
      'Business websites',
      'Personal and portfolio websites',
      'Landing pages',
      'Multi-page websites',
      'Responsive website development',
    ],
    tools: ['React', 'Next.js', 'Tailwind CSS', 'Vercel'],
    visualType: 'website',
    relatedProjectSlugs: ['editorial-studio-redesign'],
  },
  {
    id: 'full-stack-web-development',
    number: '02',
    title: 'Full-Stack Web Development',
    shortTitle: 'Full-Stack',
    summary: 'End-to-end web applications uniting clean interfaces with resilient backends.',
    description:
      'Complete application engineering covering user-facing views, server logic, relational or document database schemas, and secure authentication flows—architected so features stay maintainable as requirements grow.',
    capabilities: [
      'Complete frontend and backend development',
      'Database integration',
      'Authentication and authorization',
      'Custom web applications',
      'Scalable application architecture',
    ],
    tools: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'MongoDB'],
    visualType: 'fullstack',
    relatedProjectSlugs: ['workspace-operations-app', 'strata-content-cms'],
  },
  {
    id: 'frontend-development',
    number: '03',
    title: 'Frontend Development',
    shortTitle: 'Frontend',
    summary: 'Crisp React and Next.js interfaces with fluid, purposeful interactions.',
    description:
      'Component-driven interfaces focused on layout precision, accessible keyboard navigation, subtle compositor-friendly motion, and responsive behavior that holds up across real devices and screen widths.',
    capabilities: [
      'React and Next.js development',
      'Modern user interfaces',
      'Responsive layouts',
      'Interactive components',
      'Smooth animations and transitions',
      'Performance-focused frontend implementation',
    ],
    tools: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS'],
    visualType: 'frontend',
    relatedProjectSlugs: ['editorial-studio-redesign', 'workspace-operations-app'],
  },
  {
    id: 'backend-api-development',
    number: '04',
    title: 'Backend & API Development',
    shortTitle: 'Backend & APIs',
    summary: 'Dependable server architecture, structured APIs, and clean data modeling.',
    description:
      'Well-documented REST APIs and backend services built with Node.js and Express, complete with input validation, normalized or document database design, token-based authentication, and clear business logic separation.',
    capabilities: [
      'Node.js and Express development',
      'REST API development',
      'Database design and integration',
      'Secure authentication systems',
      'Backend business logic',
    ],
    tools: ['Node.js', 'Express.js', 'REST APIs', 'JWT', 'PostgreSQL', 'MySQL', 'Postman'],
    visualType: 'backend',
    relatedProjectSlugs: ['workspace-operations-app', 'strata-content-cms'],
  },
  {
    id: 'admin-dashboard-cms',
    number: '05',
    title: 'Admin Dashboard & CMS Development',
    shortTitle: 'Dashboards & CMS',
    summary: 'Internal management tools designed for fast, clear daily operations.',
    description:
      'Custom control panels and content management systems tailored to how your team actually works—with structured CRUD workflows, role-based access permissions, searchable tables, and focused reporting views.',
    capabilities: [
      'Custom admin dashboards',
      'Content management systems',
      'Role-based access control',
      'Data management interfaces',
      'CRUD functionality',
      'Dashboard analytics and management tools',
    ],
    tools: ['React', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL'],
    visualType: 'dashboard',
    relatedProjectSlugs: ['strata-content-cms'],
  },
  {
    id: 'website-redesign-ui',
    number: '06',
    title: 'Website Redesign & UI Improvement',
    shortTitle: 'Redesign & UI',
    summary: 'Thoughtful modernization of existing sites for sharper clarity and flow.',
    description:
      'Refining outdated interfaces into clean, balanced layouts without losing what already works. Improvements cover visual hierarchy, spacing rhythm, mobile usability, readability, and consistent interaction states.',
    capabilities: [
      'Existing website redesign',
      'Layout and visual improvements',
      'Responsive design improvements',
      'User experience enhancements',
      'Modernization of outdated interfaces',
    ],
    tools: ['React', 'Tailwind CSS', 'TypeScript', 'Next.js'],
    visualType: 'redesign',
    relatedProjectSlugs: ['editorial-studio-redesign'],
  },
  {
    id: 'performance-seo',
    number: '07',
    title: 'Website Performance & SEO',
    shortTitle: 'Performance & SEO',
    summary: 'Technical foundations that keep pages fast, crawlable, and discoverable.',
    description:
      'Practical front-end optimization paired with clean search architecture—covering Core Web Vitals tuning, responsive image delivery, semantic HTML hierarchy, metadata, canonical links, and sitemap setup.',
    capabilities: [
      'Technical SEO implementation',
      'Core Web Vitals improvements',
      'Image optimization',
      'Metadata and sitemap configuration',
      'Search-engine-friendly architecture',
      'Website performance optimization',
    ],
    tools: ['Next.js', 'React', 'Vercel', 'Netlify'],
    visualType: 'performance',
    relatedProjectSlugs: ['editorial-studio-redesign', 'workspace-operations-app'],
  },
  {
    id: 'maintenance-support',
    number: '08',
    title: 'Website Maintenance & Support',
    shortTitle: 'Maintenance',
    summary: 'Steady ongoing care to keep sites dependable after launch.',
    description:
      'Structured technical support for existing websites and web applications—resolving bugs, rolling out content or layout updates, keeping dependencies current, and strengthening baseline security practices.',
    capabilities: [
      'Bug fixing',
      'Website updates',
      'Technical improvements',
      'Security-related maintenance',
      'Ongoing development support',
    ],
    tools: ['Git', 'GitHub', 'Node.js', 'Vercel', 'Netlify'],
    visualType: 'maintenance',
    relatedProjectSlugs: ['strata-content-cms'],
  },
];

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  detail: string;
}

export const APPROACH_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Understand',
    description: 'Understand the idea, goals and requirements.',
    detail: 'Clarify audience, core workflows, constraints, and what a successful outcome looks like.',
  },
  {
    number: '02',
    title: 'Plan',
    description: 'Decide the structure, features and technical approach.',
    detail: 'Map information architecture, data models, API boundaries, and responsive layout structure.',
  },
  {
    number: '03',
    title: 'Build',
    description: 'Develop the actual website or application.',
    detail: 'Write clean, modular frontend and backend code with regular progress milestones.',
  },
  {
    number: '04',
    title: 'Refine',
    description: 'Test, optimize and improve the experience.',
    detail: 'Review responsiveness, interaction polish, accessibility, performance, and technical SEO.',
  },
  {
    number: '05',
    title: 'Deliver',
    description: 'Prepare the final project for deployment.',
    detail: 'Configure production builds, environment setup, documentation, and smooth handover.',
  },
];

export type TechId =
  | 'react'
  | 'nextjs'
  | 'javascript'
  | 'typescript'
  | 'tailwind'
  | 'nodejs'
  | 'express'
  | 'rest'
  | 'jwt'
  | 'mongodb'
  | 'postgresql'
  | 'mysql'
  | 'git'
  | 'github'
  | 'postman'
  | 'vercel'
  | 'netlify';

export interface TechGroup {
  category: string;
  description: string;
  items: { id: TechId; name: string }[];
}

export const TECH_GROUPS: TechGroup[] = [
  {
    category: 'Frontend',
    description: 'Component architecture, type safety, and responsive styling.',
    items: [
      { id: 'react', name: 'React' },
      { id: 'nextjs', name: 'Next.js' },
      { id: 'javascript', name: 'JavaScript' },
      { id: 'typescript', name: 'TypeScript' },
      { id: 'tailwind', name: 'Tailwind CSS' },
    ],
  },
  {
    category: 'Backend',
    description: 'Server logic, structured endpoints, and authentication.',
    items: [
      { id: 'nodejs', name: 'Node.js' },
      { id: 'express', name: 'Express.js' },
      { id: 'rest', name: 'REST APIs' },
      { id: 'jwt', name: 'JWT' },
    ],
  },
  {
    category: 'Database',
    description: 'Document and relational data modeling and queries.',
    items: [
      { id: 'mongodb', name: 'MongoDB' },
      { id: 'postgresql', name: 'PostgreSQL' },
      { id: 'mysql', name: 'MySQL' },
    ],
  },
  {
    category: 'Tools',
    description: 'Version control, API verification, and deployment platforms.',
    items: [
      { id: 'git', name: 'Git' },
      { id: 'github', name: 'GitHub' },
      { id: 'postman', name: 'Postman' },
      { id: 'vercel', name: 'Vercel' },
      { id: 'netlify', name: 'Netlify' },
    ],
  },
];
