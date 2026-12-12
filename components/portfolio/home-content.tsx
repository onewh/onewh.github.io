'use client';
import { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useT } from '@/lib/i18n';
import ResumeContent from '@/components/portfolio/resume-content';

import { Logo } from './mark';
import { Cover } from './hero';
import { Title } from './title';
import { Navigation, Sheet } from './navigation';
import {
  openInline,
  changeLanguage,
  closePanel,
  subscribe,
  useLocation,
  resolveEntry,
} from './route';
import { Projects } from './projects';
import { Skills } from './skill-graph';
import { Experience } from './experience';

function About() {
  const { home: h } = useT();
  const a = h.about;
  const { en } = useLocation();
  const [copied, set] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(h.email);
      set('ok');
    } catch {
      set('error');
    }
    setTimeout(() => set(''), 3000);
  }
  return (
    <>
      <section id="about" className="block about">
        <Title label={a.title} index="04">
          About
        </Title>
        <div className="bio">
          <div>
            <h3>
              {a.heading[0]}
              <br />
              {a.heading.slice(1).join(' ')}
            </h3>
            <p>{a.p1}</p>
            <p>{a.p2}</p>
          </div>
          <aside>
            <h4>{a.school}</h4>
            <p>
              {a.major}
              <br />
              {a.period}
            </p>
            <h4>{h.location}</h4>
            <p>{h.availability}</p>
          </aside>
        </div>
      </section>
      <section
        className="block contact"
        id="contact"
        aria-label={h.contactSection.heading.join(' ')}
      >
        <div>
          <Title label={h.contactTop} index="05">
            Hello
          </Title>
          <p>{h.contactSection.text}</p>
        </div>
        <div className="mail-wrap">
          <div className="email">
            <a href={'mailto:' + h.email}>{h.email}</a>
            <button
              className="plain"
              onClick={copy}
              aria-label={h.contactSection.copy}
            >
              {copied === 'ok' ? <Check /> : <Copy />}
            </button>
          </div>
          <output>
            {copied === 'ok'
              ? h.contactSection.copySuccess
              : copied === 'error'
                ? h.contactSection.copyError
                : ''}
          </output>
        </div>
      </section>
      <footer className="frame" aria-label={h.footer.tagline}>
        <a href="#home" className="brand" aria-label={h.brandAria}>
          <Logo />
        </a>
        <a href="#resume" onClick={openInline}>
          {h.resumeLabel}
        </a>
        <button onClick={changeLanguage}>{en ? '中文' : 'English'}</button>
        <a href="#home">{h.footer.backTop}</a>
      </footer>
    </>
  );
}
export default function HomeContent({
  initialSection = '',
}: {
  initialSection?: string;
}) {
  const { hash } = useLocation(initialSection);
  const { home: h } = useT();
  const [selected, setSelected] = useState('fae');
  useEffect(() => {
    const readSelection = () => {
      const id = location.hash.slice(1);
      if (id.startsWith('skill-')) setSelected(id.slice(6));
    };
    readSelection();
    return subscribe(readSelection);
  }, []);
  useEffect(() => {
    resolveEntry();
    const id = location.hash.slice(1);
    if (!id || window.self !== window.top) return;
    void document.fonts.ready.then(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }),
    );
  }, []);
  useEffect(() => {
    document.title =
      hash === 'resume'
        ? h.resumeLabel + ' · ' + h.name
        : h.name + ' · ' + h.rolePrefix + ' / ' + h.role;
  }, [h, hash]);
  return (
    <div id="portfolio">
      <Navigation />
      <main id="main">
        <Cover selected={selected} choose={setSelected} />
        <Experience />
        <Projects />
        <Skills selected={selected} />
        <About />
      </main>
      {hash === 'resume' && (
        <Sheet title={h.resumeLabel} layout="document" close={closePanel}>
          <ResumeContent onBack={closePanel} onLanguage={changeLanguage} />
        </Sheet>
      )}
    </div>
  );
}
