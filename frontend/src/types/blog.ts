export type BlogCategory =
  | "All Articles"
  | "Development"
  | "JavaScript"
  | "React & Next.js"
  | "Backend"
  | "AI & Technology"
  | "Personal Learnings";

export type BlogContentBlock =
  | {
      type: "paragraph";
      text: string;
      link?: {
        label: string;
        href: string;
        external?: boolean;
      };
    }
  | {
      type: "heading";
      level: 2 | 3;
      id: string;
      text: string;
    }
  | {
      type: "code";
      language: string;
      filename?: string;
      code: string;
    }
  | {
      type: "callout";
      title: string;
      text: string;
      tone?: "accent" | "neutral";
    }
  | {
      type: "quote";
      text: string;
      attribution?: string;
    }
  | {
      type: "list";
      ordered?: boolean;
      items: string[];
    };

export interface BlogAuthor {
  name: string;
  role: string;
  bio: string;
  avatar?: string;
  linkedinUrl?: string;
  email?: string;
  portfolioUrl?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: Exclude<BlogCategory, "All Articles">;
  tags: string[];
  coverImage: string;
  coverAlt: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  featured: boolean;
  author?: BlogAuthor;
  content: BlogContentBlock[];
}
