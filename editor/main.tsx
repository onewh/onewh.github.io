import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Undo2,
  Redo2,
  Save,
  Monitor,
  Smartphone,
  History,
  CloudCheck,
  ArrowUpRight,
  Languages,
  Check,
  Link2,
  Eye,
  NotebookPen,
} from 'lucide-react';
import type { Lang } from '@/lib/i18n';
import '@/app/globals.css';
import '@/app/resume/resume.css';
import './editor.css';
import { Preview, PreviewApp } from './preview';
import { Fields } from './fields';
import { request, useDraft, type Saved } from './history';
import {
  tabs,
  entries,
  moveEntry,
  removeEntry,
  makeEntry,
  editField,
  put,
  textValue,
  other,
  labelLang,
  cleanLists,
  collections,
  type Tab,
  type RecordTab,
  type Page,
} from './model';

const pages = { home: '首页', skills: '技能页', resume: '简历' };
function Editor({ server }: { server: Saved }) {
  const draft = useDraft(server);
  const { doc, edit } = draft;
  const [lang, setLang] = useState<Lang>('zh');
  const [tab, setTab] = useState<Tab>('jobs');
  const [page, setPage] = useState<Page>('home');
  const [selected, select] = useState('');
  const [mobile, setMobile] = useState(false);
  const [drawer, setDrawer] = useState<'history' | 'review' | ''>('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const d = doc.content[lang];
  const rows = entries(d, tab);
  const id = rows.find((x) => x.id === selected)?.id ?? rows[0]?.id ?? '';
  const paths = Object.keys(doc.review);
  const pending = paths[0],
    info = doc.review[pending];
  const anchor =
    page === 'skills'
      ? tab === 'skills'
        ? id
        : 'fae'
      : page === 'resume'
        ? ''
        : tab === 'jobs'
          ? 'job-' + id
          : tab === 'projects' || tab === 'cases'
            ? id
              ? 'project-' + id
              : 'projects'
            : tab === 'about'
              ? 'about'
              : 'home';
  const data = { page, anchor, lang, content: d };
  function navigate(t: Tab) {
    setTab(t);
    select(t === 'skills' ? 'fae' : '');
    setDrawer('');
    setPage(t === 'resume' ? 'resume' : t === 'skills' ? 'skills' : 'home');
  }
  function arrange(op: 'add' | 'delete' | number) {
    const collection = tab as RecordTab;
    if (
      op === 'delete' &&
      !confirm('删除这条记录的中英文版本和相应关联？可以撤销。')
    )
      return;
    const nextId = 'item-' + crypto.randomUUID();
    edit((next) => {
      for (const version of Object.values(next.content)) {
        if (op === 'add')
          makeEntry(
            version,
            collection,
            nextId,
            version === next.content.zh ? 'zh' : 'en',
          );
        else if (op === 'delete') removeEntry(version, collection, id);
        else moveEntry(version, collection, id, op);
      }
      if (op === 'delete')
        for (const key of Object.keys(next.review))
          if (key.includes('.$' + id + '.')) delete next.review[key];
    });
    select(op === 'add' ? nextId : op === 'delete' ? '' : id);
    if (op === 'add') setPage(tab === 'skills' ? 'skills' : 'home');
  }
  function relation(key: 'group' | 'jobId' | 'links', value: string) {
    edit((next) => {
      for (const v of Object.values(next.content)) {
        if (key === 'jobId') {
          put(v, collections[tab as RecordTab] + '.$' + id + '.jobId', value);
          continue;
        }
        const skill = v.graph.skills.find((s) => s.id === id)!;
        if (key === 'group') {
          skill.links = [
            ...new Set([
              value,
              ...skill.links.filter((k) => k !== skill.group),
            ]),
          ];
          skill.group = value;
        } else {
          const linked = v.graph.skills.find((s) => s.id === value)!;
          if (linked.links.includes(id))
            linked.links = linked.links.filter((k) => k !== id);
          else if (skill.links.includes(value))
            skill.links = skill.links.filter((k) => k !== value);
          else skill.links.push(value);
        }
      }
    });
  }
  function change(path: string, value: string, label: string, list = false) {
    edit(
      (next) => editField(next, lang, path, value, label, list),
      lang + path,
    );
    setError('');
    setNote('');
  }
  async function save(publish = false) {
    if (paths.length && publish) {
      setDrawer('review');
      setError('请先核对待处理的译文，再发布。');
      return;
    }
    if (
      publish &&
      !confirm(
        '将当前中英文资料保存到项目并发布到 onewh.github.io？请确认联系方式和案例可以公开。',
      )
    )
      return;
    setBusy(true);
    setError('');
    setNote('');
    try {
      const content = cleanLists(structuredClone(doc.content));
      const { revision } = await request<{ revision: string }>('save', {
        content,
        revision: draft.revision,
      });
      draft.snapshot({ ...doc, content }, revision);
      if (publish) {
        setNote('已保存，正在构建并提交…');
        const result = await request<{ sha: string; unchanged: boolean }>(
          'publish',
          { revision },
        );
        setNote(
          result.unchanged
            ? '内容已与源分支一致。'
            : '已提交 ' +
                result.sha.slice(0, 7) +
                '，部署进度可在 GitHub Actions 查看。',
        );
      } else setNote('已保存到项目，已留存版本。线上内容未变。');
    } catch (e) {
      setNote('');
      setError(
        e instanceof Error ? e.message : '请检查本机编辑器是否正在运行。',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="studio" onBlur={draft.finish}>
      <header className="ed-header">
        <div className="ed-brand">
          <b>WH</b>
          <span>
            网站编辑器<small>仅本机可见</small>
          </span>
        </div>
        <div className="ed-row ed-tools">
          <button
            disabled={busy || !draft.canUndo}
            onClick={() => draft.undo()}
            aria-label="撤销"
            title="撤销"
          >
            <Undo2 />
          </button>
          <button
            disabled={busy || !draft.canRedo}
            onClick={() => draft.undo(true)}
            aria-label="重做"
            title="重做"
          >
            <Redo2 />
          </button>
          <button
            disabled={busy}
            onClick={() => setDrawer(drawer === 'history' ? '' : 'history')}
            aria-label="历史版本"
            title="历史版本"
            aria-pressed={drawer === 'history'}
          >
            <History />
            <span>历史版本</span>
          </button>
        </div>
        <div className="ed-row ed-publish">
          <button disabled={busy} onClick={() => save()}>
            <Save />
            保存到项目
          </button>
          <button
            disabled={busy}
            className="ed-primary"
            onClick={() => save(true)}
          >
            {busy ? '处理中…' : '发布上线'}
            <ArrowUpRight />
          </button>
        </div>
      </header>
      <fieldset disabled={busy} className="ed-workspace">
        <nav className="ed-tabs" aria-label="编辑栏目">
          {Object.entries(tabs).map(([k, title]) => (
            <button
              aria-pressed={tab === k && !drawer}
              onClick={() => navigate(k as Tab)}
              key={k}
            >
              {title}
            </button>
          ))}
        </nav>
        <div className="ed-feedback" aria-live="polite">
          <span className={draft.storageError ? 'ed-error' : ''}>
            <CloudCheck />
            {draft.storageError
              ? '无法保存浏览器草稿，请保存到项目。'
              : '草稿自动保存在本机'}
          </span>
          {error ? (
            <strong className="ed-error">{error}</strong>
          ) : (
            note && <strong>{note}</strong>
          )}
          {note.startsWith('已提交') && (
            <a
              href="https://github.com/onewh/onewh.github.io/actions"
              target="_blank"
              rel="noreferrer"
            >
              查看部署进度 ↗
            </a>
          )}
          <button
            onClick={() => setDrawer(drawer === 'review' ? '' : 'review')}
          >
            <Languages />
            {paths.length ? '核对译文 · ' + paths.length : '暂无待核对译文'}
          </button>
        </div>
        <div className="ed-columns">
          <div className="ed-panel ed-stack" key={drawer || tab}>
            <div className="ed-between">
              <h2>
                {drawer === 'history'
                  ? '历史版本'
                  : drawer === 'review'
                    ? '核对译文'
                    : tabs[tab]}
              </h2>
              {drawer ? (
                <button onClick={() => setDrawer('')}>返回编辑</button>
              ) : (
                <div className="ed-row">
                  {(['zh', 'en'] as const).map((l) => (
                    <button
                      key={l}
                      aria-pressed={lang === l}
                      onClick={() => setLang(l)}
                    >
                      {labelLang(l)}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {drawer === 'history' ? (
              <>
                <p className="ed-note">
                  保留最近 10 个本地版本。恢复后可先预览，再决定是否保存或发布。
                </p>
                <button
                  onClick={() => {
                    draft.snapshot();
                    setNote('已在本机保留当前版本。');
                  }}
                >
                  <NotebookPen />
                  保留当前版本
                </button>
                {draft.versions.map((v) => (
                  <div className="ed-between ed-history" key={v.at}>
                    <span>{new Date(v.at).toLocaleString('zh-CN')}</span>
                    <button
                      onClick={() => {
                        edit((next) =>
                          Object.assign(next, structuredClone(v.doc)),
                        );
                        setDrawer('');
                        setNote('已恢复到草稿。');
                      }}
                    >
                      恢复到草稿
                    </button>
                  </div>
                ))}
              </>
            ) : drawer === 'review' ? (
              info ? (
                <div className="ed-stack" key={pending}>
                  <h3>{info.label}</h3>
                  <label className="ed-field">
                    <span>{labelLang(other(info.target))}原文</span>
                    <p>{textValue(doc.content[other(info.target)], pending)}</p>
                  </label>
                  <label className="ed-field">
                    <span>
                      {labelLang(info.target)}译文
                      {info.list ? ' · 每行一条' : ''}
                    </span>
                    <textarea
                      rows={5}
                      value={textValue(doc.content[info.target], pending)}
                      onChange={(e) => {
                        const value = e.target.value;
                        edit(
                          (next) =>
                            put(
                              next.content[info.target],
                              pending,
                              info.list ? value.split('\n') : value,
                            ),
                          pending,
                        );
                      }}
                    />
                  </label>
                  <button
                    className="ed-primary"
                    disabled={
                      !info.list &&
                      !textValue(doc.content[info.target], pending).trim()
                    }
                    onClick={() => {
                      edit((next) => {
                        delete next.review[pending];
                      });
                      setError('');
                    }}
                  >
                    <Check />
                    确认这条译文 · 剩余 {paths.length}
                  </button>
                </div>
              ) : (
                <p>已完成核对，可以返回编辑。</p>
              )
            ) : (
              <Fields
                {...{ tab, d, id, change, relation, arrange }}
                setId={select}
              />
            )}
          </div>
          <section className="ed-live">
            <div className="ed-between">
              <h3>
                <Eye />
                实时预览
              </h3>
              <div className="ed-row">
                {Object.entries(pages).map(([k, title]) => (
                  <button
                    aria-pressed={page === k}
                    key={k}
                    onClick={() => setPage(k as Page)}
                  >
                    {title}
                  </button>
                ))}
              </div>
              <div className="ed-row">
                <button
                  aria-label="桌面预览"
                  aria-pressed={!mobile}
                  onClick={() => setMobile(false)}
                >
                  <Monitor />
                </button>
                <button
                  aria-label="手机预览"
                  aria-pressed={mobile}
                  onClick={() => setMobile(true)}
                >
                  <Smartphone />
                </button>
              </div>
            </div>
            <Preview
              scene={data}
              mobile={mobile}
              toggleLang={() => setLang(other(lang))}
            />
            <p className="ed-note">
              <Link2 />{' '}
              {page === 'skills'
                ? '节点自动排列，选择任意技能查看连线。'
                : '首页与简历共用姓名、经历和教育信息。'}
            </p>
          </section>
        </div>
      </fieldset>
    </div>
  );
}

const container = createRoot(document.getElementById('root')!);
if (window.location.pathname === '/preview') container.render(<PreviewApp />);
else
  request<Saved>('content')
    .then((server) => container.render(<Editor server={server} />))
    .catch(() => container.render(<p>读取资料失败，请检查本地服务后刷新。</p>));
