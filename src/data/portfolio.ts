interface ProjectsCopy {
  label: string;
  heading: string;
  viewAll: string;
}

interface PillarsCopy {
  title: string;
  body: string;
  joinTitle: string;
  joinBody: string;
}

interface AboutCopy {
  label: string;
  heading: string;
  body: string;
  lead: string;
  approach: string;
  servicesPurpose: string;
}

interface JournalCopy {
  label: string;
  heading: string;
  news: string;
  readMore: string;
  viewAll: string;
}

interface ServicesCopy {
  label: string;
  heading: string;
  capLabel: string;
  capLead: string;
  viewAll: string;
  pillars: {
    editing: string;
    motion: string;
    color: string;
    marketing: string;
  };
  list: { title: string; service: string }[];
}

export interface HomeCopy {
  projects: ProjectsCopy;
  services: ServicesCopy;
  pillars: PillarsCopy;
  about: AboutCopy;
  journal: JournalCopy;
}

interface HeroCopy {
  subtitle: string;
  title: string;
  approach: string;
  servicesPurpose: string;
}

interface HeroImgCopy {
  viewProject: string;
  cat: string;
  title: string;
  excerpt: string;
  image: string;
  workId: string;
}

interface IntroCopy {
  before: string;
  text: string;
  words: string[];
}

interface NavCopy {
  work: string;
  services: string;
  about: string;
  journal: string;
  contact: string;
}

interface FooterCopy {
  who: string;
  letChat: string;
  slides: string[];
  email: string;
  phone: string;
  copyright: string;
  legal: string;
  privacy: string;
  social: {
    instagram: string;
    behance: string;
    linkedin: string;
  };
  urls: {
    instagram: string;
    behance: string;
    linkedin: string;
  };
  menu: {
    work: string;
    services: string;
    about: string;
    journal: string;
    contact: string;
  };
}

interface PageCopy {
  label: string;
  heading: string;
}

interface WorkCopy {
  filterAll: string;
  empty: string;
  addWork: string;
}

interface ServicesPageCopy {
  capLabel: string;
  capLead: string;
  pillars: {
    editing: string;
    motion: string;
    color: string;
    marketing: string;
  };
  ctaTitle: string;
  ctaLink: string;
}

interface JournalPageCopy {
  news: string;
  filterAll: string;
  loadMore: string;
}

interface AboutPageCopy {
  body: string;
  ctaLink: string;
}

interface ContactPageCopy {
  emailLabel: string;
  phoneLabel: string;
  socialLabel: string;
  ctaTitle: string;
  ctaLink: string;
}

interface CaseCopy {
  back: string;
  aboutProject: string;
  contribution: string;
  aboutService: string;
}

export interface Copy {
  hero: HeroCopy;
  heroImg: HeroImgCopy;
  intro: IntroCopy;
  nav: NavCopy;
  footer: FooterCopy;
  pages: {
    work: PageCopy;
    services: PageCopy;
    about: PageCopy;
    journal: PageCopy;
    contact: PageCopy;
  };
  work: WorkCopy;
  servicesPage: ServicesPageCopy;
  journalPage: JournalPageCopy;
  aboutPage: AboutPageCopy;
  contactPage: ContactPageCopy;
  case: CaseCopy;
  preloader: { names: string[] };
}

export const PILLAR_KEYS = ['editing', 'motion', 'color', 'marketing'] as const;
export type PillarKey = (typeof PILLAR_KEYS)[number];

export interface PortfolioWork {
  id: string;
  category: string;
  title: string;
  description: string;
  process: string;
  type: 'video' | 'image';
  year?: string;
  thumb?: string;
  src?: string;
  url?: string;
  jenis?: string;
  campaign?: string;
  performa?: string;
  views?: number;
  date?: string;
  problem?: string;
  goal?: string;
  solution?: string;
  result?: string;
}

/** A work is flagship when all four curated narrative fields are filled. */
export function isFlagship(w: PortfolioWork): boolean {
  return Boolean(w.problem && w.goal && w.solution && w.result);
}

export interface PortfolioProject {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  description: string;
  companyDesc?: string;
  process?: string;
  companyDescEn?: string;
  processEn?: string;
  type: 'video' | 'image';
  year?: string;
  thumb?: string;
  src?: string;
  placeholder?: boolean;
  /**
   * Page composition. "editorial" is the offset dark-card layout; it only
   * replaces the project overview, never the category sub-pages (see
   * ProjectContent: the switch also requires an empty projectCategory).
   */
  layout?: 'default' | 'editorial';
  works: PortfolioWork[];
  categories: string[];
  /** Project photo shown in the editorial hero (landscape). */
  photo?: string;
  /** IDs of works to showcase in the "winning videos" section, ordered. */
  featuredIds?: string[];
}

export interface PortfolioService {
  id: string;
  title: string;
  description: string;
  process: string;
  type: 'video' | 'image';
  thumb?: string;
  src?: string;
}

export interface PortfolioArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  body: string;
  cover?: string;
}

export interface PortfolioData {
  projects: PortfolioProject[];
  services: PortfolioService[];
  articles: PortfolioArticle[];
  home: HomeCopy;
  copy: Copy;
}

// --seed-- (injected to avoid circular runtime import with seed.ts type import)
import { SEED_PROJECTS, SEED_SERVICES } from './seed';


const EMPTY_HOME: HomeCopy = {
  projects: { label: '', heading: '', viewAll: '' },
  services: {
    label: '',
    heading: '',
    capLabel: '',
    capLead: '',
    viewAll: '',
    pillars: { editing: '', motion: '', color: '', marketing: '' },
    list: [],
  },
  pillars: { title: '', body: '', joinTitle: '', joinBody: '' },
  about: { label: '', heading: '', body: '', lead: '', approach: '', servicesPurpose: '' },
  journal: { label: '', heading: '', news: '', readMore: '', viewAll: '' },
};

const EMPTY_COPY: Copy = {
  hero: { subtitle: '', title: '', approach: '', servicesPurpose: '' },
  heroImg: { viewProject: '', cat: '', title: '', excerpt: '', image: '', workId: '' },
  intro: { before: '', text: '', words: [] },
  nav: { work: '', services: '', about: '', journal: '', contact: ''},
  footer: {
    who: 'Who is Nasrul',
    letChat: '',
    slides: [],
    email: 'lionelnetzyr@gmail.com',
    phone: '+62 858-1547-0110',
    copyright: '©2026 Nasrul.',
    legal: '',
    privacy: '',
    social: { instagram: '', behance: '', linkedin: '' },
    urls: { instagram: 'https://www.instagram.com/nsrl.maulana', behance: '', linkedin: '' },
    menu: { work: '', services: '', about: '', journal: '', contact: '' },
  },
  pages: {
    work: { label: '', heading: '' },
    services: { label: '', heading: '' },
    about: { label: '', heading: '' },
    journal: { label: '', heading: '' },
    contact: { label: '', heading: '' },
  },
  work: { filterAll: '', empty: '', addWork: '' },
  servicesPage: {
    capLabel: '',
    capLead: '',
    pillars: { editing: '', motion: '', color: '', marketing: '' },
    ctaTitle: '',
    ctaLink: '',
  },
  journalPage: { news: '', filterAll: '', loadMore: '' },
  aboutPage: { body: '', ctaLink: '' },
  contactPage: { emailLabel: '', phoneLabel: '', socialLabel: '', ctaTitle: '', ctaLink: '' },
  case: { back: '', aboutProject: '', contribution: '', aboutService: '' },
  preloader: { names: [] },
};

const DEFAULT_PORTFOLIO: PortfolioData = {
  projects: [],
  services: [],
  articles: [],
  home: EMPTY_HOME,
  copy: EMPTY_COPY,
};

export function uid(prefix = 'item'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function seedPortfolioData(): PortfolioData {
  return { ...DEFAULT_PORTFOLIO, projects: SEED_PROJECTS, services: SEED_SERVICES };
}


export function driveEmbedUrl(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `https://drive.google.com/file/d/${src}/preview`;
}