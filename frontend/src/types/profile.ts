export interface ProfileExperience {
  company: string;
  role: string;
  duration: string;
  location: string;
  responsibilities: string[];
}

export interface ProfileEducation {
  institution: string;
  degree: string;
  duration?: string;
}

export interface ProfileCertification {
  title: string;
  provider: string;
}

export interface ProfileSkills {
  topSkills: string[];
  frontend: string[];
  backendAndDatabase: string[];
  toolsAndPlatforms: string[];
  focusAreas: string[];
}

export interface ProfileContact {
  address: string;
  location: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  linkedinUrl: string;
  portfolioUrl: string;
}

export interface ProfileData {
  fullName: string;
  firstName: string;
  shortRole: string;
  headline: string;
  summary: string[];
  contact: ProfileContact;
  skills: ProfileSkills;
  experience: ProfileExperience[];
  education: ProfileEducation[];
  certifications: ProfileCertification[];
}
