export interface ClientAvatar {
  src: string;
  zClass: string;
  msClass: string;
}

export interface ServiceItemProps {
  number: string;
  title: string;
  description: string;
  tags: string[];
  thumb: string;
  thumbAlt: string;
  alignRight?: boolean;
}

export interface PortfolioCardProps {
  title: string;
  tags: string[];
  thumb: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface AwardRowProps {
  number: string;
  organization: string;
  title: string;
  year: string;
  backgroundImage: string;
  current?: boolean;
}

export interface TestimonialSlideProps {
  thumb: string;
  videoUrl: string;
  quote: string;
  author: string;
  role: string;
  aosDelay: string;
}

export interface BrandSlot {
  active?: string;
  hover?: string;
  aosDelay?: string;
}
