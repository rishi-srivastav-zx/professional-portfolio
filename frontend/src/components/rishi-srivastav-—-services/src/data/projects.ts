export interface ProjectItem {
  slug: string;
  title: string;
  category: string;
  scopeNote: string;
  summary: string;
  description: string;
  thumbnail: string;
  thumbnailAlt: string;
  stack: string[];
  serviceIds: string[];
  serviceLabels: string[];
  highlights: string[];
  architecture: {
    label: string;
    detail: string;
  }[];
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'workspace-operations-app',
    title: 'Project Workspace Application',
    category: 'Full-Stack Web Application',
    scopeNote: 'Representative Architecture',
    summary:
      'A multi-view team workspace connecting task management, project tracking, and structured reporting through a REST API backend.',
    description:
      'Designed to demonstrate clean end-to-end architecture across a React and TypeScript interface, Express REST endpoints, JWT-secured routes, and relational PostgreSQL tables. Emphasis is placed on predictable state flows, crisp readability, and responsive layouts from desktop down to mobile.',
    thumbnail: '/src/assets/images/project_fullstack_saas_1798028018903.jpg',
    thumbnailAlt:
      'Matte laptop on a bright off-white desk displaying a clean project workspace web application interface beside a linen notebook and pen.',
    stack: ['React', 'TypeScript', 'Node.js', 'Express.js', 'PostgreSQL', 'JWT'],
    serviceIds: [
      'full-stack-web-development',
      'frontend-development',
      'backend-api-development',
      'performance-seo',
    ],
    serviceLabels: ['Full-Stack Development', 'Backend & APIs'],
    highlights: [
      'Authenticated workspace routes with role-aware navigation',
      'Structured REST API endpoints with clear request validation',
      'Relational data schema connecting projects, tasks, and members',
      'Responsive grid layout prioritizing legible typography and spacing',
    ],
    architecture: [
      {
        label: 'Frontend Layer',
        detail: 'Modular React components styled with Tailwind CSS, using TypeScript contracts aligned to backend responses.',
      },
      {
        label: 'API & Auth Layer',
        detail: 'Express.js REST service with JWT verification middleware and clean separation between controllers and data access.',
      },
      {
        label: 'Database Layer',
        detail: 'PostgreSQL schema structured around foreign-key relationships for reliable querying and task state updates.',
      },
    ],
  },
  {
    slug: 'strata-content-cms',
    title: 'Strata Admin Dashboard & CMS',
    category: 'Admin Dashboard & CMS',
    scopeNote: 'Representative Architecture',
    summary:
      'A focused internal content and operations dashboard supporting structured CRUD workflows, user management, and publishing states.',
    description:
      'Built around the daily realities of editorial and operations teams who need fast tables, unmistakable action controls, and role-based permissions without visual clutter. Every screen balances high information density with calm spacing and strong typographic contrast.',
    thumbnail: '/src/assets/images/project_admin_dashboard_1798028017544.jpg',
    thumbnailAlt:
      'Frameless desktop monitor on a light architectural desk showing a clean light-mode admin dashboard and CMS interface with sidebar navigation and data rows.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'MongoDB', 'REST APIs'],
    serviceIds: [
      'admin-dashboard-cms',
      'full-stack-web-development',
      'backend-api-development',
      'maintenance-support',
    ],
    serviceLabels: ['Admin Dashboard & CMS', 'Full-Stack Development'],
    highlights: [
      'Full CRUD workflows for pages, entries, and media references',
      'Role-based access controls separating editor and admin actions',
      'Clear tabular views with status labels, filtering, and quick actions',
      'Maintainable component system built for straightforward future updates',
    ],
    architecture: [
      {
        label: 'Interface System',
        detail: 'Reusable table, form, and sidebar primitives engineered for keyboard usability and quick scanning.',
      },
      {
        label: 'Content Modeling',
        detail: 'Flexible MongoDB collections supporting draft, pending review, and published content states.',
      },
      {
        label: 'Operational Safety',
        detail: 'Explicit confirmation patterns, server-side input checks, and clean Git workflow for ongoing maintenance.',
      },
    ],
  },
  {
    slug: 'editorial-studio-redesign',
    title: 'Editorial Portfolio & Website Redesign',
    category: 'Website Development & Redesign',
    scopeNote: 'Representative Architecture',
    summary:
      'A typography-led responsive website redesign translating an outdated multi-page layout into a crisp, search-friendly editorial experience.',
    description:
      'Focused on structural clarity, responsive proportion across desktop and tablet screens, semantic HTML outlines, and fast asset delivery. Strong typographic hierarchy replaces visual clutter so visitors immediately understand the work and next step.',
    thumbnail: '/src/assets/images/project_editorial_redesign_1798028016394.jpg',
    thumbnailAlt:
      'Desktop monitor and vertical tablet side by side on a pale travertine desk displaying a clean responsive editorial website redesign.',
    stack: ['Next.js', 'React', 'Tailwind CSS', 'Vercel'],
    serviceIds: [
      'website-development',
      'website-redesign-ui',
      'frontend-development',
      'performance-seo',
    ],
    serviceLabels: ['Website Redesign', 'Performance & SEO'],
    highlights: [
      'Editorial grid system tuned for desktop, tablet, and narrow mobile widths',
      'Semantic document structure with clean heading hierarchy and metadata',
      'Lightweight CSS-first interactions respecting prefers-reduced-motion',
      'Optimized media sizing and clean canonical URL architecture',
    ],
    architecture: [
      {
        label: 'Visual System',
        detail: 'Disciplined neutral canvas, strong charcoal ink contrast, and a single restrained orange accent reserved for key actions.',
      },
      {
        label: 'Responsive Grid',
        detail: 'Fluid typography scale and asymmetric grid spans adapting cleanly from 1920px wide monitors down to 360px phones.',
      },
      {
        label: 'Performance & SEO',
        detail: 'Zero unnecessary runtime bloat, descriptive Open Graph cards, canonical links, and crawlable semantic markup.',
      },
    ],
  },
];

export const HERO_VISUAL_IMAGE = '/src/assets/images/hero_dev_composition_1798028017571.jpg';
export const HERO_VISUAL_ALT =
  'Minimalist studio composition of layered translucent glass grid sheets, drafted architectural flowchart paper, brushed charcoal aluminum block, and a single thin burnt-orange drafting thread on pale plaster.';
