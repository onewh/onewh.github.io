import { useRef, useState, useEffect, type ReactNode } from 'react';
import { ArrowUpRight, X, Search } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { Logo } from './mark';

import { changeLanguage, goTo, useLocation } from './route';
export function Sheet({
  close,
  title,
  children,
  layout = '',
}: {
  close: () => void;
  title: string;
  children: ReactNode;
  layout?: string;
}) {
  const el = useRef<HTMLDialogElement>(null);
  const { closeLabel } = useT();
  useEffect(() => {
    const d = el.current!;
    const source = document.activeElement;
    d.showModal();
    d.querySelector('input')?.focus();
    const from = history.state?.from;
    return () => {
      // Back may align the viewport to a heading even if the dialog opened
      // halfway down a section. Let explicit links to other sections win.
      const top = window.scrollY;
      d.close();
      if (layout !== 'find' && location.hash === from) {
        requestAnimationFrame(() => {
          window.scrollTo({ top, behavior: 'instant' });
          if (source instanceof HTMLElement)
            source.focus({ preventScroll: true });
        });
      } else if (source instanceof HTMLElement)
        source.focus({ preventScroll: true });
    };
  }, [layout]);
  useEffect(() => {
    const dialog = el.current!;
    function backdrop(e: MouseEvent) {
      if (e.target === dialog) close();
    }
    dialog.addEventListener('click', backdrop);
    return () => dialog.removeEventListener('click', backdrop);
  }, [close]);
  return (
    <dialog
      className={'sheet ' + layout}
      ref={el}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="spread">
        <button
          className="dismiss plain"
          aria-label={closeLabel}
          onClick={close}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Navigation() {
  const { en } = useLocation();
  const { home: h, graph: g, toggleLabel, toggleAria } = useT();
  const [mode, setMode] = useState('');
  const [q, setQ] = useState('');

  const [active, setActive] = useState(0);
  useEffect(() => {
    const anchors = ['home', 'experience', 'projects', 'skills', 'about'].map(
      (id) => document.getElementById(id),
    );
    function update() {
      const limit = window.innerHeight * 0.33;
      const index = anchors.reduce(
        (last, section, i) =>
          section && section.getBoundingClientRect().top <= limit ? i : last,
        0,
      );
      setActive(
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2
          ? 4
          : index,
      );
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  const close = () => {
    setMode('');
    setQ('');
  };
  const searchLabel = en ? 'Search' : '搜索';
  const sections = [
    ['#home', h.nav.home, 'Home'],
    ['#experience', h.nav.experience, 'Experience'],
    ['#projects', h.nav.projects, 'Work'],
    ['#skills', h.nav.skills, 'Skills'],
    ['#about', h.nav.about, 'About'],
    ['#resume', h.resumeLabel, 'Resume'],
    ['#contact', h.contactTop, 'Contact'],
  ];
  const items = [
    ...sections.map(([url, title, cap]) => ({
      url,
      title,
      desc: en ? '' : cap,
    })),
    ...[...h.projects.items, ...h.cases.items].map((p) => ({
      url: '#project-' + p.id,
      title: p.title,
      desc: 'description' in p ? p.stack : p.summary,
    })),
    ...h.experience.jobs.map((j) => ({
      url: '#job-' + j.id,
      title: j.company,
      desc: j.role,
    })),
    ...g.skills.map((s) => ({
      url: '#skill-' + s.id,
      title: s.label,
      desc: s.description,
    })),
  ];
  const term = q.trim().toLowerCase();
  const match = items.filter((s) =>
    (s.title + ' ' + s.desc).toLowerCase().includes(term),
  );
  if (term)
    match.sort(
      (a, b) =>
        Number(b.title.toLowerCase().startsWith(term)) -
        Number(a.title.toLowerCase().startsWith(term)),
    );
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return;
      if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k')) {
        e.preventDefault();
        setMode('find');
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  return (
    <>
      <a href="#main" className="skip">
        {h.skipLink}
      </a>
      <header className="mast">
        <div className="frame bar">
          <a className="brand" href={'#home'} aria-label={h.brandAria}>
            <Logo />
            <span>{h.nameLatin}</span>
          </a>
          <nav aria-label={h.navAria}>
            {sections.slice(0, 5).map(([url, title], index) => (
              <a
                key={url}
                href={url}
                aria-current={index === active ? 'page' : undefined}
              >
                {title}
              </a>
            ))}
          </nav>
          <div className="actions">
            <button
              className="plain"
              aria-label={searchLabel}
              onClick={() => setMode('find')}
            >
              <Search size={19} strokeWidth={1.8} />
            </button>
            <button
              className="lang"
              aria-label={toggleAria}
              onClick={changeLanguage}
            >
              {toggleLabel}
            </button>
            <a className="bar-cta" href={'#contact'}>
              {h.contactTop}
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </header>
      {mode === 'find' && (
        <Sheet close={close} title={searchLabel} layout="find">
          <input
            type="search"
            aria-label={searchLabel}
            value={q}
            placeholder={
              en ? 'Search work, skills, experience…' : '搜索项目、技能、经历…'
            }
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === 'Enter' &&
                !e.nativeEvent.isComposing &&
                match.length
              ) {
                e.preventDefault();
                close();
                goTo(match[0].url);
              }
            }}
          />
          <div className="matches">
            {!match.length && (
              <output>
                {en
                  ? 'No matches. Try a company or a skill.'
                  : '没有匹配项，试试公司或技能名称。'}
              </output>
            )}
            {match.map(({ url, title, desc }) => (
              <a
                key={url}
                href={url}
                onClick={(e) => {
                  e.preventDefault();
                  close();
                  goTo(url);
                }}
              >
                <b>{title}</b>
                {desc && <span>{desc}</span>}
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}
