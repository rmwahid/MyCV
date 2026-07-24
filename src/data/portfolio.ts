// Typed loader for data.json — single source of truth for the portfolio.
// All components should consume the data through the helper exports below
// rather than importing data.json directly.

import portfolioData from '../../data.json';

// ---------- TypeScript Interfaces ----------

export interface Identity {
  fullName: string;
  professionalTitle: string;
  tagline: string;
}

export interface Contact {
  phone: string;
  email: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
}

export interface Language {
  name: string;
  proficiency: string;
}

export interface Education {
  year: number;
  institution: string;
  degree: string;
  gpa: number;
  toefl: number;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface Skills {
  technical: SkillCategory[];
  professionalResponsibilities: string[];
}

export interface SubApp {
  name: string;
  internalName?: string;
  type: string;
  description: string;
}

export interface Project {
  name: string;
  internalName?: string;
  role: string;
  techStack: Record<string, string[]>;
  description: string;
  keypoints?: string[];
  subApps?: SubApp[];
  achievements: string[];
  highlight?: boolean;
}

export interface Experience {
  company: string;
  role: string;
  location: string;
  periodStart: string;
  periodEnd: string | null;
  current: boolean;
  type: string;
  confidential?: boolean;
  projects: Project[];
}

export interface TimelineEntry {
  order: number;
  periodStart: string;
  periodEnd: string | null;
  company: string;
  role: string;
  type: string;
  current?: boolean;
}

export interface Metadata {
  sourceFile: string;
  sourcePages: number;
  extractedOn: string;
  lastUpdated: string;
  otherReferenceFilesConsulted: string[];
  notes: string[];
}

export interface Portfolio {
  identity: Identity;
  contact: Contact;
  objective: string;
  languages: Language[];
  education: Education[];
  skills: Skills;
  experiences: Experience[];
  timeline: TimelineEntry[];
  metadata: Metadata;
}

// ---------- Typed data ----------

export const portfolio = portfolioData as Portfolio;

// ---------- Helpers ----------

export const getIdentity = (): Identity => portfolio.identity;
export const getContact = (): Contact => portfolio.contact;
export const getObjective = (): string => portfolio.objective;
export const getLanguages = (): Language[] => portfolio.languages;
export const getEducation = (): Education[] => portfolio.education;
export const getSkills = (): Skills => portfolio.skills;
export const getExperiences = (): Experience[] => portfolio.experiences;
export const getTimeline = (): TimelineEntry[] => portfolio.timeline;
export const getMetadata = (): Metadata => portfolio.metadata;

// ---------- Formatters ----------

/**
 * Format a YYYY-MM string to "Mon YYYY" (e.g. "2020-03" -> "Mar 2020").
 * Returns "Present" for null values.
 */
export const formatPeriod = (period: string | null): string => {
  if (!period) return 'Present';
  const [year, month] = period.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = parseInt(month, 10) - 1;
  return `${months[monthIdx]} ${year}`;
};

/**
 * Flatten a project's techStack object into a single list of strings.
 */
export const flattenTechStack = (techStack: Record<string, string[]>): string[] => {
  return Object.values(techStack).flat();
};

/**
 * Count total projects across all experiences.
 */
export const countProjects = (): number => {
  return portfolio.experiences.reduce((sum, exp) => sum + exp.projects.length, 0);
};

/**
 * Count total achievements across all projects.
 */
export const countAchievements = (): number => {
  return portfolio.experiences.reduce(
    (sum, exp) => sum + exp.projects.reduce((s, p) => s + p.achievements.length, 0),
    0,
  );
};

/**
 * Count total skill items across all technical categories.
 */
export const countSkillItems = (): number => {
  return portfolio.skills.technical.reduce((sum, cat) => sum + cat.items.length, 0);
};

/**
 * Count distinct skill categories.
 */
export const countSkillCategories = (): number => {
  return portfolio.skills.technical.length;
};
