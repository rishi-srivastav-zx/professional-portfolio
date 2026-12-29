import type { BlogPost } from "./blog";

export type AdminSectionId =
  | "overview"
  | "hero"
  | "about"
  | "projects"
  | "blogs"
  | "queue"
  | "live"
  | "experience"
  | "services"
  | "skills"
  | "statistics"
  | "testimonials"
  | "archive"
  | "contact"
  | "leads"
  | "seo"
  | "media"
  | "navigation"
  | "settings"
  | "ai-overview"
  | "ai-knowledge"
  | "ai-documents"
  | "ai-processing"
  | "ai-playground"
  | "ai-conversations"
  | "ai-leads"
  | "ai-analytics"
  | "ai-settings";

export type ContentStatus = "published" | "draft";

export interface CtaButton {
  id: string;
  label: string;
  url: string;
  variant: "primary" | "secondary";
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  visible: boolean;
}

export interface HeroContent {
  displayTitle: string;
  heading: string;
  subheading: string;
  description: string;
  availabilityText: string;
  isAvailable: boolean;
  profileImage: string;
  backgroundImage: string;
  highlights: string[];
  ctaButtons: CtaButton[];
  socialLinks: SocialLink[];
  updatedAt: string;
}

export interface AboutContent {
  heading: string;
  subheading: string;
  paragraphs: string[];
  profileImage: string;
  roleBadgeValue: string;
  roleBadgeLabel: string;
  highlights: string[];
  topSkills: string[];
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  longDescription: string;
  category: string;
  technologies: string[];
  thumbnail: string;
  gallery: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  status: ContentStatus;
  order: number;
  updatedAt: string;
}

export interface ExperienceItem {
  id: string;
  number: string;
  organization: string;
  title: string;
  year: string;
  backgroundImage: string;
  isCurrent: boolean;
  order: number;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: string;
  thumbnail: string;
  thumbAlt?: string;
  alignRight?: boolean;
  features: string[];
  visible: boolean;
  order: number;
  updatedAt: string;
}

export type SkillCategory =
  | "Frontend"
  | "Backend & Database"
  | "Tools & Platforms"
  | "Focus Area";

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  icon: string;
  level: number; // 0-100
  visible: boolean;
  order: number;
}

export interface StatisticItem {
  id: string;
  title: string;
  value: number;
  suffix: string;
  description: string;
  order: number;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  company: string;
  role: string;
  avatar: string;
  videoUrl?: string;
  quote: string;
  rating: number; // 1-5
  visible: boolean;
  order: number;
  updatedAt: string;
}

export interface ArchiveItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  category: string;
  externalUrl: string;
  year: string;
  visible: boolean;
  order: number;
  updatedAt: string;
}

export interface ContactContent {
  email: string;
  phone: string;
  address: string;
  location: string;
  availabilityStatus: string;
  formHeading: string;
  formDescription: string;
  ctaLabel: string;
  ctaUrl: string;
  socialProfiles: SocialLink[];
  updatedAt: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  url: string;
  visible: boolean;
  order: number;
}

export interface NavigationContent {
  brandName: string;
  headerLinks: NavLinkItem[];
  footerDescription: string;
  footerLinks: NavLinkItem[];
  socialLinks: SocialLink[];
  copyrightText: string;
  updatedAt: string;
}

export interface SeoPageConfig {
  id: string;
  pageName: string;
  path: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  updatedAt: string;
}

export type MediaCategory = "Portfolio" | "Services" | "Profile" | "Certificates" | "Shapes";

export interface MediaAsset {
  id: string;
  fileName: string;
  url: string;
  category: MediaCategory;
  dimensions: string;
  size: string;
  altText: string;
  uploadedAt: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  domain: string;
  language: string;
  timezone: string;
  maintenanceMode: boolean;
  enableAnimations: boolean;
  enableBlog: boolean;
  analyticsId: string;
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  action: string;
  target: string;
  section: AdminSectionId;
  timestamp: string;
  type: "create" | "update" | "delete" | "publish" | "settings";
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
}

export interface BlogSeoSettings {
  seoTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
  ogDescription?: string;
}

export interface AdminBlogPost extends BlogPost {
  status: ContentStatus;
  seo?: BlogSeoSettings;
}

export interface CmsState {
  hero: HeroContent;
  about: AboutContent;
  projects: ProjectItem[];
  blogs: AdminBlogPost[];
  experience: ExperienceItem[];
  services: ServiceItem[];
  skills: SkillItem[];
  statistics: StatisticItem[];
  testimonials: TestimonialItem[];
  archive: ArchiveItem[];
  contact: ContactContent;
  navigation: NavigationContent;
  seoPages: SeoPageConfig[];
  media: MediaAsset[];
  settings: SiteSettings;
  activity: ActivityEntry[];
}
