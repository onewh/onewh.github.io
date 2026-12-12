import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('..', import.meta.url));
export const languages = ['zh', 'en'];
const filename = (dir, lang) => join(dir, 'data', lang + '.json');
export async function readContent(dir = root) {
  const files = await Promise.all(
    languages.map((l) => readFile(filename(dir, l), 'utf8')),
  );
  const revision = createHash('sha256')
    .update(JSON.stringify(files))
    .digest('hex');
  return {
    revision,
    content: { zh: JSON.parse(files[0]), en: JSON.parse(files[1]) },
  };
}
const check = (ok, message) => {
  if (!ok) throw new Error(message);
};
const lists = {
  'home.experience.jobs': {
    id: '',
    company: '',
    role: '',
    period: '',
    text: '',
    tags: [''],
    bullets: [''],
  },
  'home.projects.items': {
    id: '',
    jobId: '',
    mark: '',
    title: '',
    tag: '',
    description: '',
    body: '',
    stack: '',
    details: [''],
  },
  'home.cases.items': {
    id: '',
    jobId: '',
    tag: '',
    title: '',
    summary: '',
    background: '',
    problem: '',
    action: '',
    result: '',
  },
  'graph.skills': {
    id: '',
    jobId: '',
    group: '',
    links: [''],
    short: '',
    label: '',
    description: '',
  },
  'resume.skillGroups': { name: '', text: '' },
};
const labels = {
  home: '首页',
  experience: '经历',
  jobs: '工作经历',
  projects: '项目',
  cases: '技术案例',
  graph: '星图',
  skills: '技能',
  resume: '简历',
  skillGroups: '技能分类',
  cards: '芯片标注',
  name: '姓名或名称',
  role: '职位',
  company: '公司名称',
  period: '时间',
  text: '说明',
  tags: '标签',
  bullets: '简历补充要点',
  mark: '卡片标识',
  title: '标题',
  tag: '分类',
  description: '介绍',
  body: '项目背景',
  details: '主要贡献',
  stack: '技术栈',
  summary: '概述',
  background: '应用背景',
  problem: '问题',
  action: '行动',
  result: '验证结果',
  short: '图上简称',
  label: '名称',
  email: '联系邮箱',
  meta: '联系信息',
  areasText: '专业方向',
  nameLatin: '英文署名',
  rolePrefix: '职位简称',
  availability: '求职状态',
  location: '所在地',
  school: '毕业院校',
  major: '专业与学历',
  heading: '标题',
  p1: '个人经历',
  p2: '工作理念',
  tagline: '页脚文字',
  legend: '星图分区名称',
  about: '关于',
  contactSection: '联系',
  footer: '页脚',
  expertise: '专业方向',
};
function shape(value, model, path) {
  const msg =
    '请检查' +
    path
      .split('.')
      .filter((k) => k !== 'items')
      .map((k) =>
        /^\d+$/.test(k) ? '第' + (Number(k) + 1) + '条' : (labels[k] ?? k),
      )
      .join(' · ');
  if (typeof model === 'string') {
    check(typeof value === 'string' && value.length <= 10000, msg);
    if (!path.endsWith('.jobId')) check(value.trim(), msg);
  } else if (Array.isArray(model)) {
    check(Array.isArray(value) && value.length <= 200, msg);
    const template = lists[path];
    if (
      !template &&
      !path.endsWith('.tags') &&
      !path.endsWith('.bullets') &&
      !path.endsWith('.details') &&
      !path.endsWith('.links')
    )
      check(value.length === model.length, msg);
    value.forEach((x, i) => shape(x, template || model[0], path + '.' + i));
  } else {
    check(
      value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        Object.keys(value).length === Object.keys(model).length,
      msg,
    );
    for (const [key, v] of Object.entries(model))
      shape(value[key], v, path ? path + '.' + key : key);
  }
}
function ids(items) {
  const list = items.map((x) => x.id);
  check(
    list.every((id) => /^[a-z][\w-]{0,63}$/.test(id)) &&
      list.length === new Set(list).size,
    '记录编号重复或无效',
  );
  return list;
}
function structure(d) {
  const { home: h, graph: g } = d;
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(h.email), '请输入有效的联系邮箱');
  check(h.experience.jobs.length > 0, '至少保留一段经历');
  const jobs = ids(h.experience.jobs),
    skills = ids(g.skills);
  ids([...h.projects.items, ...h.cases.items]);
  const roots = ['wang', 'fae', 'auto', 'software'];
  check(
    roots.every((id) => skills.includes(id)),
    '请保留星图的中心和三个专业方向',
  );
  for (const s of g.skills) {
    check(
      s.id === 'wang' ? s.group === 'core' : roots.slice(1).includes(s.group),
      '技能分类无效',
    );
    check(
      roots.includes(s.id)
        ? s.id === 'wang' || s.id === s.group
        : s.links.length > 0,
      '请为技能选择关联节点',
    );
    check(
      new Set(s.links).size === s.links.length &&
        s.links.every((id) => id !== s.id && skills.includes(id)),
      '技能连线指向不存在的节点',
    );
  }
  check(
    h.expertise.cards.length === 3 &&
      h.expertise.cards.every((c) => skills.includes(c.skillId)),
    '首页标注需要对应的技能',
  );
  for (const item of [...g.skills, ...h.projects.items, ...h.cases.items])
    check(!item.jobId || jobs.includes(item.jobId), '找不到关联的工作经历');
  return JSON.stringify({
    jobs,
    projects: h.projects.items.map((p) => [p.id, p.jobId]),
    cases: h.cases.items.map((p) => [p.id, p.jobId]),
    skills: g.skills.map((s) => [s.id, s.group, s.jobId, s.links]),
    focus: h.expertise.cards.map((c) => c.skillId),
    groups: d.resume.skillGroups.length,
  });
}
export function validate(content, template) {
  check(content && content.zh && content.en, '需要中文和英文两份内容');
  for (const l of languages) {
    try {
      shape(content[l], template.zh, '');
    } catch (error) {
      throw new Error(
        (l === 'zh' ? '中文' : '英文') + '版 · ' + error.message,
        { cause: error },
      );
    }
  }
  check(
    structure(content.zh) === structure(content.en),
    '中英文的记录、顺序或技能关联不一致',
  );
}
export async function saveContent({ content, revision }, dir = root) {
  const before = await readContent(dir);
  check(
    before.revision === revision,
    '文件已在其他地方修改。请先备份草稿，再刷新页面。',
  );
  validate(content, before.content);
  const suffix = '.' + randomUUID() + '.tmp';
  const targets = languages.map((l) => filename(dir, l));
  const originals = await Promise.all(targets.map((file) => readFile(file)));
  let written = 0;
  try {
    await Promise.all(
      targets.map((f, i) =>
        writeFile(
          f + suffix,
          JSON.stringify(content[languages[i]], null, 2) + '\n',
          { flag: 'wx' },
        ),
      ),
    );
    check(
      (await readContent(dir)).revision === revision,
      '保存时发生冲突，请刷新后重试。',
    );
    for (const f of targets) {
      await rename(f + suffix, f);
      written++;
    }
  } catch (error) {
    for (let i = 0; i < written; i++) await writeFile(targets[i], originals[i]);
    throw error;
  } finally {
    await Promise.all(targets.map((f) => rm(f + suffix, { force: true })));
  }
  return readContent(dir);
}
