export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
    ME: "/api/auth/me",
  },
  HEALTH: {
    SERVER: "/api/health",
    DATABASE: "/api/health/db",
  },
  CONTENT: {
    BASE: "/api/content",
    PUBLIC: "/api/content/public",
    TEMPLATE: "/api/content/template",
    BULK_PREVIEW: "/api/content/bulk-import/preview",
    BULK_COMMIT: "/api/content/bulk-import/commit",
    BULK_DELETE: "/api/content/bulk-delete",
    BULK_STATUS: "/api/content/bulk-status",
  },
  MEDIA: {
    AUTH: "/api/media/auth",
    UPLOAD: "/api/media/upload",
    BASE: "/api/media",
  },
  CONTACT: {
    BASE: "/api/contact",
  },
  CRM: {
    BOOTSTRAP: "/api/crm/bootstrap",
    PROJECTS: "/api/crm/projects",
    PUBLIC_PROJECTS: "/api/crm/public/projects",
    EXPERIENCES: "/api/crm/experiences",
    PUBLIC_EXPERIENCES: "/api/crm/public/experiences",
    SERVICES: "/api/crm/services",
    PUBLIC_SERVICES: "/api/crm/public/services",
    TESTIMONIALS: "/api/crm/testimonials",
    PUBLIC_TESTIMONIALS: "/api/crm/public/testimonials",
    NAVIGATION: "/api/crm/navigation",
  },
} as const;
