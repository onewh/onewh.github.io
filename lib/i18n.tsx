'use client';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import zhData from '@/data/zh.json';
import enData from '@/data/en.json';

export type Lang = 'zh' | 'en';

export interface ProjectItem {
  id: string;
  jobId: string;
  mark: string;
  title: string;
  tag: string;
  description: string;
  body: string;
  details: string[];
  stack: string;
}

export interface CaseItem {
  id: string;
  jobId: string;
  title: string;
  tag: string;
  summary: string;
  background: string;
  problem: string;
  action: string;
  result: string;
}

export interface CareerJob {
  id: string;
  bullets: string[];
  company: string;
  role: string;
  period: string;
  text: string;
  tags: string[];
}

export interface Dict {
  langName: string;
  toggleLabel: string;
  toggleAria: string;
  closeLabel: string;
  home: {
    skipLink: string;
    brandAria: string;
    navAria: string;
    nav: Record<
      'home' | 'experience' | 'projects' | 'skills' | 'about',
      string
    >;
    email: string;
    nameLatin: string;
    location: string;
    rolePrefix: string;
    viewSkills: string;
    relatedJob: string;
    relatedSkills: string;
    relatedProject: string;
    resumeLabel: string;
    contactTop: string;
    availability: string;
    name: string;
    role: string;
    secondaryAction: string;
    expertise: {
      title: string;
      cards: { skillId: string; name: string; text: string }[];
    };
    experience: {
      title: string;
      currentBadge: string;
      jobs: CareerJob[];
    };
    projects: {
      title: string;
      viewDetails: string;
      items: ProjectItem[];
    };
    cases: {
      label: string;
      background: string;
      problem: string;
      action: string;
      result: string;
      items: CaseItem[];
    };
    about: {
      title: string;
      heading: string[];
      p1: string;
      p2: string;
      period: string;
      school: string;
      major: string;
    };
    contactSection: {
      heading: string[];
      period: string;
      text: string;
      send: string;
      copy: string;
      copied: string;
      copyError: string;
      copySuccess: string;
    };
    footer: {
      tagline: string;
      backTop: string;
    };
  };
  graph: {
    panelAria: string;
    heading: string;
    legendAria: string;
    legend: string[];
    related: string;
    directions: string;
    all: string;
    showAll: string;
    resetAria: string;
    skills: {
      group: string;
      links: string[];
      jobId: string;
      id: string;
      label: string;
      short?: string;
      description: string;
    }[];
  };
  resume: {
    back: string;
    print: string;
    meta: string;
    profile: string;
    summary: string;
    work: string;
    education: string;
    skills: string;
    skillGroups: { name: string; text: string }[];
    areas: string;
    areasText: string;
  };
}

export const dict: Record<Lang, Dict> = {
  zh: zhData,
  en: enData,
};

interface LangContextValue {
  lang: Lang;
  altPath: string;
  content: Dict;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({
  initialLang,
  altPath,
  children,
  content,
}: {
  initialLang: Lang;
  altPath: string;
  children: ReactNode;
  content?: Dict;
}) {
  const lang = initialLang;
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [lang]);
  return (
    <LangContext.Provider
      value={{ lang, altPath, content: content ?? dict[lang] }}
    >
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used within a LanguageProvider');
  return ctx;
}

export function useT(): Dict {
  return useLang().content;
}
