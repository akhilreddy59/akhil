export type ExperienceStage = 'intro' | 'book';

export interface MetricItem {
  label: string;
  value: string;
}

export interface ProjectLink {
  label: string;
  url: string;
  kind: 'live' | 'github' | 'external';
}

export interface DiagramNode {
  label: string;
  detail: string;
}

export interface ProjectSpread {
  id: string;
  folioLeft: string;
  folioRight: string;
  chapterLabel: string;
  title: string;
  subtitle: string;
  narrative: string;
  architecturePoints: string[];
  stack: string[];
  diagramNodes: DiagramNode[];
  metrics: MetricItem[];
  githubUrl?: string;
  liveUrl?: string;
  secondaryLiveUrl?: string;
  secondaryLiveLabel?: string;
  marginNote: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface BookCoverConfig {
  monogram: string;
  title: string;
  subtitle: string;
  author: string;
  editionYear: string;
  prompt: string;
}

export interface TocEntry {
  spreadIndex: number;
  chapterNumber: string;
  title: string;
  subtitle: string;
  pageRange: string;
}

export interface LeftPageData {
  pageNumber: string;
  runningHeader: string;
  chapterLabel: string;
  title: string;
  subtitle?: string;
  marginalia: string;
  kind: 'preface' | 'project-chapter' | 'arsenal-skills' | 'colophon-contact';
  // Preface
  bioLines?: string[];
  education?: string;
  experience?: string;
  location?: string;
  signatureText?: string;
  // Project chapter
  narrative?: string;
  architecturePoints?: string[];
  // Arsenal skills
  skillGroups?: SkillGroup[];
  // Colophon contact
  availability?: string;
  email?: string;
  directLinks?: {
    label: string;
    handle: string;
    url: string;
  }[];
}

export interface RightPageData {
  pageNumber: string;
  runningHeader: string;
  marginalia: string;
  kind: 'toc' | 'project-blueprint' | 'credentials' | 'colophon-craft';
  title: string;
  caption?: string;
  // TOC
  tocEntries?: TocEntry[];
  // Project blueprint
  diagramNodes?: DiagramNode[];
  metrics?: MetricItem[];
  stack?: string[];
  links?: ProjectLink[];
  // Credentials
  certifications?: string[];
  // Colophon craft
  colophonParagraphs?: string[];
  resumeUrl?: string;
  resumeLabel?: string;
  signOffQuote?: string;
}

export interface BookSpread {
  id: string;
  chapterCode: string;
  shortTitle: string;
  left: LeftPageData;
  right: RightPageData;
}
