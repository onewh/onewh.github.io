import type { Dict, Lang } from '@/lib/i18n';

export const tabs = {
  profile: '个人介绍',
  jobs: '工作经历',
  projects: '项目',
  cases: '技术案例',
  skills: '技能星图',
  about: '关于与联系',
  resume: '简历',
};
export type Tab = keyof typeof tabs;
export type Page = 'home' | 'skills' | 'resume';
export type Content = Record<Lang, Dict>;
export type DocumentState = {
  content: Content;
  review: Record<string, { label: string; target: Lang; list: boolean }>;
};
export type Version = { at: number; doc: DocumentState };
export type RecordTab = 'jobs' | 'projects' | 'cases' | 'skills';
export const collections = {
  jobs: 'home.experience.jobs',
  projects: 'home.projects.items',
  cases: 'home.cases.items',
  skills: 'graph.skills',
};
export type Entry = {
  id: string;
  company?: string;
  title?: string;
  label?: string;
};
export const fixed = [
  'wang',
  'fae',
  'auto',
  'software',
  'ic',
  'discrete',
  'support',
];
export const other = (lang: Lang) => (lang === 'zh' ? 'en' : 'zh');
export const labelLang = (lang: Lang) => (lang === 'zh' ? '中文' : '英文');
export function get<T = string>(from: unknown, path: string): T {
  let item = from;
  for (const key of path.split('.')) {
    if (key.startsWith('$') && Array.isArray(item))
      item = item.find((v: Entry) => v.id === key.slice(1));
    else item = (item as Record<string, unknown>)[key];
  }
  return item as T;
}
export function put(obj: Dict, path: string, value: string | string[]) {
  const last = path.lastIndexOf('.');
  get<Record<string, unknown>>(obj, path.slice(0, last))[path.slice(last + 1)] =
    value;
}
export function textValue(doc: Dict, path: string) {
  const v = get<string | string[]>(doc, path);
  return Array.isArray(v) ? v.join('\n') : v;
}
export function entries(doc: Dict, tab: Tab): Entry[] {
  return tab in collections
    ? get<Entry[]>(doc, collections[tab as RecordTab])
    : [];
}
export function entryName(x: Entry) {
  return x.company || x.title || x.label || '待填写';
}
export function makeEntry(d: Dict, tab: RecordTab, id: string, lang: Lang) {
  const zh = lang === 'zh';
  if (tab === 'skills') {
    d.graph.skills.push({
      id,
      label: '',
      short: '',
      description: '',
      jobId: d.home.experience.jobs[0].id,
      links: ['fae'],
      group: 'fae',
    });
  } else if (tab === 'jobs') {
    d.home.experience.jobs.unshift({
      id,
      company: '',
      role: '',
      text: '',
      period: '',
      tags: [],
      bullets: [],
    });
  } else if (tab === 'projects') {
    d.home.projects.items.push({
      id,
      jobId: '',
      title: '',
      mark: '',
      tag: '',
      description: '',
      body: '',
      details: [],
      stack: '',
    });
  } else {
    d.home.cases.items.push({
      id,
      jobId: d.home.experience.jobs[0].id,
      title: '',
      tag: zh ? '技术支持' : 'Technical support',
      summary: '',
      background: '',
      problem: '',
      action: '',
      result: '',
    });
  }
}
export function removeEntry(d: Dict, tab: RecordTab, id: string) {
  const rows = entries(d, tab),
    index = rows.findIndex((x) => x.id === id);
  if (index < 0) return;
  if (tab === 'skills') {
    if (fixed.includes(id)) return;
    for (const skill of d.graph.skills) {
      skill.links = skill.links.filter((v) => v !== id);
      if (!skill.links.length && !fixed.includes(skill.id))
        skill.links.push(skill.group);
    }
  }
  if (tab === 'jobs') {
    if (rows.length === 1) return;
    for (const x of [
      ...d.graph.skills,
      ...d.home.projects.items,
      ...d.home.cases.items,
    ])
      if (x.jobId === id) x.jobId = '';
  }
  rows.splice(index, 1);
}
export function moveEntry(d: Dict, tab: RecordTab, id: string, offset: number) {
  const rows = entries(d, tab),
    i = rows.findIndex((x) => x.id === id);
  if (i < 0 || i + offset < 0 || i + offset >= rows.length) return;
  rows.splice(i + offset, 0, ...rows.splice(i, 1));
}
export function editField(
  doc: DocumentState,
  lang: Lang,
  path: string,
  value: string,
  label: string,
  list = false,
) {
  const v = list ? value.split('\n') : value;
  put(doc.content[lang], path, v);
  if (
    path === 'home.email' ||
    path === 'home.about.period' ||
    path === 'home.nameLatin'
  ) {
    put(doc.content[other(lang)], path, v);
    return;
  }
  const record = path.split('.').find((k) => k.startsWith('$'));
  const summary = record
    ? entryName(
        [
          ...doc.content[lang].home.experience.jobs,
          ...doc.content[lang].home.projects.items,
          ...doc.content[lang].home.cases.items,
          ...doc.content[lang].graph.skills,
        ].find((v) => v.id === record.slice(1)) ?? { id: '' },
      )
    : '';
  doc.review[path] ??= {
    target: other(lang),
    label: [summary, label].filter(Boolean).join(' · '),
    list,
  };
}
export function cleanLists(content: Content) {
  for (const d of Object.values(content)) {
    for (const j of d.home.experience.jobs)
      for (const k of ['tags', 'bullets'] as const)
        j[k] = j[k].map((s) => s.trim()).filter(Boolean);
    for (const p of d.home.projects.items)
      p.details = p.details.map((s) => s.trim()).filter(Boolean);
    for (const s of d.graph.skills) {
      if (!s.short?.trim()) s.short = s.label;
      if (s.id === 'wang') s.label = s.short = d.home.name;
    }
  }
  return content;
}
