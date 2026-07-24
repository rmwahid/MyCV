// CV data layer: transforms portfolio data.json into ATS-friendly structures.
// Used by pdf-generator.ts to produce ATS-safe PDF download.
//
// ATS principles:
// - Single column, plain text, no tables
// - Standard section headings
// - Action verb bullets
// - Consistent date format: "Mar 2020 - Present"
// - Confidential: codenames only, internalName skipped

import {
  getIdentity,
  getContact,
  getObjective,
  getExperiences,
  getEducation,
  getSkills,
  getLanguages,
} from '../data/portfolio';
import { flattenTechStack } from '../data/portfolio';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** ATS-standard date format: "Mar 2020" or "Present". */
export const formatATSPeriod = (period: string | null): string => {
  if (!period) return 'Present';
  const [year, month] = period.split('-');
  const idx = parseInt(month, 10) - 1;
  return `${MONTHS[idx]} ${year}`;
};

/** ATS-standard date range: "Mar 2020 - Present". */
export const formatATSRange = (start: string, end: string | null): string => {
  return `${formatATSPeriod(start)} - ${formatATSPeriod(end)}`;
};

/**
 * Standard CV filename: "Role_FirstNameLastName[_variant].pdf"
 * Examples:
 *   - "SoftwareDeveloper_RezzaMaulanaWahid_Full.pdf"
 *   - "SoftwareDeveloper_RezzaMaulanaWahid_Concise.pdf"
 *
 * Ready-to-use filename so recruiter gets the file without manual rename.
 */
export const buildCVFilename = (variant: 'full' | 'concise'): string => {
  const identity = getIdentity();
  const role = identity.professionalTitle.replace(/[^a-zA-Z0-9]/g, '');
  const name = identity.fullName.replace(/[^a-zA-Z0-9]/g, '');
  return `${role}_${name}_${variant.charAt(0).toUpperCase() + variant.slice(1)}.pdf`;
};

export interface CVContact {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  website: string;
}

export interface CVExperienceEntry {
  company: string;
  role: string;
  location: string;
  dateRange: string;
  current: boolean;
  projects: {
    name: string;
    role: string;
    description: string;
    keypoints: string[];
    techStack: string[];
    achievements: string[];
  }[];
}

export interface CVEducationEntry {
  institution: string;
  degree: string;
  year: number;
  gpa: number;
  toefl: number;
}

export interface CVSkillCategory {
  category: string;
  items: string[];
}

export interface CVLanguage {
  name: string;
  proficiency: string;
}

export interface CVData {
  contact: CVContact;
  summary: string;
  experience: CVExperienceEntry[];
  education: CVEducationEntry[];
  skills: CVSkillCategory[];
  languages: CVLanguage[];
}

/**
 * Build ATS-friendly CV data from portfolio source.
 *
 * @param variant - 'full' (all 18 projects, ~4 pages) or 'concise' (highlight
 *                  projects only with limited achievements, ~1-2 pages).
 *                  Concise mode filters to projects flagged `highlight: true`
 *                  in data.json and caps achievements to top 3 per project.
 */
export const buildCVData = (variant: 'full' | 'concise' = 'full'): CVData => {
  const identity = getIdentity();
  const contact = getContact();
  const experiences = getExperiences();
  const education = getEducation();
  const skills = getSkills();
  const languages = getLanguages();

  return {
    contact: {
      name: identity.fullName,
      title: identity.professionalTitle,
      email: contact.email,
      phone: contact.phone,
      location: contact.location,
      github: contact.github.replace('https://', ''),
      linkedin: contact.linkedin,
      website: contact.website.replace('https://', ''),
    },
    summary: getObjective(),
    experience: experiences
      .map((exp) => ({
        company: exp.company,
        role: exp.role,
        location: exp.location,
        dateRange: formatATSRange(exp.periodStart, exp.periodEnd),
        current: exp.current,
        // Filter projects in concise mode; cap achievements per project
        projects: exp.projects
          .filter((p) => variant === 'full' || (p as any).highlight === true)
          .map((p) => ({
            name: p.name,
            role: p.role,
            description: p.description,
            keypoints: p.keypoints || [],
            techStack: flattenTechStack(p.techStack),
            achievements:
              variant === 'concise' ? p.achievements.slice(0, 3) : p.achievements,
          })),
      }))
      // Drop companies that have no projects left after concise filter
      .filter((exp) => exp.projects.length > 0),
    education: education.map((e) => ({
      institution: e.institution,
      degree: e.degree,
      year: e.year,
      gpa: e.gpa,
      toefl: e.toefl,
    })),
    skills: skills.technical.map((cat) => ({
      category: cat.category,
      items: cat.items,
    })),
    languages: languages.map((l) => ({
      name: l.name,
      proficiency: l.proficiency,
    })),
  };
};
