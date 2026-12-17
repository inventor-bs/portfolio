export type ProjectKind = 'WORK' | 'PERSONAL';
export type SkillCategory = 'FRONTEND' | 'BACKEND' | 'DATABASE' | 'TOOLS';

export interface Skill {
  name: string;
  category: SkillCategory;
  iconKey: string | null;
}

export interface Profile {
  fullName: string;
  headline: string;
  bio: string;
  location: string | null;
  openToWork: boolean;
  nowLearning: string | null;
  email: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  avatarUrl: string | null;
  cvUrl: string | null;
  yearsOfExperience: number | null;
}

export interface ProjectSummary {
  slug: string;
  title: string;
  summary: string;
  coverImageUrl: string | null;
  kind: ProjectKind;
  featured: boolean;
  skills: Skill[];
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectDetail extends ProjectSummary {
  content: string;
  repoUrl: string | null;
  liveUrl: string | null;
  startedOn: string | null;
  endedOn: string | null;
  links: ProjectLink[];
}

export interface ProjectFilter {
  q?: string;
  tag?: string;
  featured?: boolean;
  kind?: ProjectKind;
}
