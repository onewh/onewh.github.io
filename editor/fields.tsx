import { useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { Dict } from '@/lib/i18n';
import {
  fixed,
  entries,
  entryName,
  textValue,
  collections,
  type Tab,
  type RecordTab,
} from './model';

type Props = {
  d: Dict;
  tab: Tab;
  id: string;
  setId: (id: string) => void;
  change: (path: string, value: string, label: string, list?: boolean) => void;
  relation: (key: 'group' | 'jobId' | 'links', value: string) => void;
  arrange: (op: 'add' | 'delete' | number) => void;
};
type Field = (
  key: string,
  label: string,
  kind?: 'text' | 'paragraph' | 'lines',
  hint?: string,
) => React.ReactNode;

function CaseFields({ field, k }: { field: Field; k: string }) {
  const [step, setStep] = useState(0);
  const questions = [
    ['应用背景', '客户用在什么场景？', 'background'],
    ['问题', '遇到了什么问题？', 'problem'],
    ['行动', '你具体做了什么？', 'action'],
    ['验证结果', '如何验证结果？', 'result'],
  ];
  const [, q, key] = questions[step];
  return (
    <>
      <p className="ed-note">只记录可以公开的情况，省略客户名称和内部资料。</p>
      {field(k + 'title', '案例标题')}
      {field(k + 'tag', '分类')}
      {field(k + 'summary', '一句话概括', 'paragraph')}
      <div className="ed-steps">
        {questions.map(([name], i) => (
          <button
            key={name}
            aria-pressed={step === i}
            onClick={() => setStep(i)}
          >
            {name}
          </button>
        ))}
      </div>
      {field(k + key, q, 'paragraph')}
      <div className="ed-row">
        <button disabled={!step} onClick={() => setStep(step - 1)}>
          <ChevronLeft />
          上一步
        </button>
        {step < 3 && (
          <button onClick={() => setStep(step + 1)}>
            下一步
            <ChevronRight />
          </button>
        )}
      </div>
    </>
  );
}

export function Fields({
  d,
  tab,
  id,
  setId,
  change,
  relation,
  arrange,
}: Props) {
  const [focus, setFocus] = useState(1);
  const rows = entries(d, tab),
    idx = rows.findIndex((x) => x.id === id);
  const field: Field = (key, label, kind = 'text', hint) => {
    const attrs = {
      value: textValue(d, key),
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => change(key, e.target.value, label, kind === 'lines'),
      'data-path': key,
      placeholder: hint || '请填写' + label,
    };
    return (
      <label className="ed-field" key={key}>
        <span>
          {label}
          {kind === 'lines' && <small>每行一条</small>}
        </span>
        {kind === 'text' ? (
          <input {...attrs} />
        ) : (
          <textarea {...attrs} rows={kind === 'lines' ? 4 : 3} />
        )}
      </label>
    );
  };
  const h = d.home;
  if (tab === 'profile')
    return (
      <>
        <div className="ed-pair">
          {field('home.name', '姓名')}
          {field('home.nameLatin', '英文署名')}
        </div>
        <div className="ed-pair">
          {field('home.rolePrefix', '职位简称')}
          {field('home.role', '专业方向')}
        </div>
        {field(
          'home.experience.jobs.$' + h.experience.jobs[0].id + '.text',
          '当前职责',
          'paragraph',
        )}
        <p className="ed-note">与第一段经历和简历共用，修改一次即可。</p>
        <div className="ed-pair">
          {field('home.availability', '求职状态')}
          {field('home.location', '所在地')}
        </div>
        <h3>首页星图</h3>
        {d.graph.legend.map((_, i) =>
          field('graph.legend.' + i, '方向 ' + (i + 1)),
        )}
        <h3>半导体支持标注</h3>
        <div className="ed-steps">
          {h.expertise.cards.map((c, i) => (
            <button
              key={c.skillId}
              onClick={() => setFocus(i)}
              aria-pressed={focus === i}
            >
              {c.name || '标注 ' + (i + 1)}
            </button>
          ))}
        </div>
        {field('home.expertise.cards.' + focus + '.name', '标注名称')}
        {field(
          'home.expertise.cards.' + focus + '.text',
          '标注说明',
          'paragraph',
        )}
      </>
    );
  if (tab === 'about')
    return (
      <>
        {field('home.about.heading.0', '标题上行')}
        {field('home.about.heading.1', '标题下行')}
        {field('home.about.p1', '个人经历', 'paragraph')}
        {field('home.about.p2', '工作理念', 'paragraph')}
        {field('home.about.school', '毕业院校')}
        {field('home.about.major', '专业与学历')}
        {field('home.about.period', '就读时间')}
        <h3>联系方式</h3>
        {field('home.email', '联系邮箱')}
        {field('home.contactSection.heading.0', '邀请语上行')}
        {field('home.contactSection.heading.1', '邀请语下行')}
        {field('home.contactSection.text', '补充说明')}
        {field('home.footer.tagline', '页脚文字')}
      </>
    );
  if (tab === 'resume')
    return (
      <>
        <p className="ed-note">
          姓名、职业方向、工作和教育经历与主页共用。到对应栏目修改，简历会同步更新。
        </p>
        {field('resume.meta', '联系信息')}
        {field('resume.summary', '个人简介', 'paragraph')}
        {field('resume.areasText', '专业方向', 'paragraph')}
        {d.resume.skillGroups.map((s, i) => (
          <div className="ed-stack" key={i}>
            {field('resume.skillGroups.' + i + '.name', '技能分类 ' + (i + 1))}
            {field(
              'resume.skillGroups.' + i + '.text',
              '技能说明',
              'paragraph',
            )}
          </div>
        ))}
      </>
    );
  const k = collections[tab as RecordTab] + '.$' + id + '.';
  const skill = d.graph.skills.find((s) => s.id === id);
  const root = skill && ['wang', 'fae', 'auto', 'software'].includes(id);
  const canDelete =
    tab === 'skills' ? !fixed.includes(id) : tab !== 'jobs' || rows.length > 1;
  const item =
    tab === 'projects'
      ? h.projects.items[idx]
      : tab === 'cases'
        ? h.cases.items[idx]
        : skill;
  return (
    <>
      <div className="ed-row ed-picker">
        <select
          aria-label="选择记录"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {rows.map((x) => (
            <option key={x.id} value={x.id}>
              {entryName(x)}
            </option>
          ))}
        </select>
        <button onClick={() => arrange('add')}>
          <Plus />
          新增
        </button>
        {rows.length > 0 && (
          <>
            <button
              onClick={() => arrange(-1)}
              aria-label="上移"
              title="上移"
              disabled={idx <= 0}
            >
              <ArrowUp />
            </button>
            <button
              onClick={() => arrange(1)}
              aria-label="下移"
              title="下移"
              disabled={idx === rows.length - 1}
            >
              <ArrowDown />
            </button>
            <button
              onClick={() => arrange('delete')}
              aria-label="删除记录"
              title="删除记录"
              disabled={!canDelete}
            >
              <Trash2 />
            </button>
          </>
        )}
      </div>
      {idx < 0 && (
        <div className="ed-empty">
          <h3>还没有{tab === 'cases' ? '技术案例' : '项目'}</h3>
          <p>点“新增”开始填写。中英文会共用同一条记录。</p>
        </div>
      )}
      {idx >= 0 && tab === 'jobs' && (
        <>
          {field(k + 'company', '公司名称')}
          <div className="ed-pair">
            {field(k + 'role', '职位')}
            {field(k + 'period', '任职时间')}
          </div>
          {field(k + 'text', '职责概述', 'paragraph')}
          <p className="ed-note">
            首页与简历共用。排在首位的经历显示为当前工作。
          </p>
          {field(k + 'tags', '标签', 'lines', '选填')}
          {field(k + 'bullets', '简历补充要点', 'lines', '选填')}
        </>
      )}
      {item && tab !== 'jobs' && (
        <label className="ed-field">
          <span>关联经历</span>
          <select
            value={item.jobId}
            onChange={(e) => relation('jobId', e.target.value)}
          >
            <option value="">暂不关联</option>
            {h.experience.jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.company}
              </option>
            ))}
          </select>
        </label>
      )}
      {idx >= 0 && tab === 'projects' && (
        <>
          {field(k + 'title', '项目名称')}
          <div className="ed-pair">
            {field(k + 'mark', '卡片标识')}
            {field(k + 'tag', '分类')}
          </div>
          {field(k + 'description', '一句话介绍')}
          {field(k + 'body', '项目背景', 'paragraph')}
          {field(k + 'details', '主要贡献', 'lines')}
          {field(k + 'stack', '技术栈')}
        </>
      )}
      {idx >= 0 && tab === 'cases' && (
        <CaseFields key={id} field={field} k={k} />
      )}
      {skill && tab === 'skills' && (
        <>
          {!root && (
            <label className="ed-field">
              <span>所属方向</span>
              <select
                value={skill.group}
                onChange={(e) => relation('group', e.target.value)}
              >
                {['fae', 'auto', 'software'].map((v, i) => (
                  <option key={v} value={v}>
                    {d.graph.legend[i]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {id !== 'wang' && (
            <div className="ed-pair">
              {field(k + 'label', '技能名称')}
              {field(k + 'short', '图上简称', 'text', '默认使用技能名称')}
            </div>
          )}
          {root &&
            id !== 'wang' &&
            field(
              'graph.legend.' + ['fae', 'auto', 'software'].indexOf(id),
              '星图分区名称',
            )}
          {field(k + 'description', '实际应用', 'paragraph')}
          {!root && (
            <>
              <h3>关联节点</h3>
              <p className="ed-note">
                勾选后自动连线和排布。换方向时会自动连接新的分区。
              </p>
              <div className="ed-relations">
                {d.graph.skills
                  .filter((s) => s.id !== id)
                  .map((s) => (
                    <label key={s.id}>
                      <input
                        type="checkbox"
                        checked={
                          skill.links.includes(s.id) || s.links.includes(id)
                        }
                        onChange={() => relation('links', s.id)}
                      />
                      {s.label}
                    </label>
                  ))}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
