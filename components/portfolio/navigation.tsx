'use client';
import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLang, useT } from '@/lib/i18n';

export function usePaths() {
  const { lang } = useLang();
  const base = lang === 'zh' ? '' : '/en';
  return {
    home: base || '/',
    skills: base + '/skills',
    resume: base + '/resume',
  };
}
export function Navigation({
  skills = false,
  selected = '',
}: {
  skills?: boolean;
  selected?: string;
}) {
  const t = useT(),
    h = t.home;
  const { altPath } = useLang();
  const paths = usePaths();
  const [active, setActive] = useState('home');
  const sections = Object.keys(h.nav) as Array<keyof typeof h.nav>;
  const target = (section: string) =>
    (skills ? paths.home : '') + '#' + section;
  useEffect(() => {
    if (skills) return;
    const anchors = Array.from(
      document.querySelectorAll<HTMLElement>('[data-section]'),
    );
    function track() {
      const current = anchors
        .filter(
          (n) => n.getBoundingClientRect().top < window.innerHeight * 0.36,
        )
        .pop();
      setActive(current?.id ?? 'home');
    }
    track();
    window.addEventListener('scroll', track, { passive: true });
    return () => window.removeEventListener('scroll', track);
  }, [skills]);
  const langHash = skills
    ? selected
      ? '#' + selected
      : ''
    : active === 'home'
      ? ''
      : '#' + active;
  return (
    <>
      <a className="skip-link" href={skills ? '#map' : '#home'}>
        {h.skipLink}
      </a>
      <header className="topbar">
        <div className="bar-inner">
          <a className="brand" href={target('home')} aria-label={h.brandAria}>
            <strong>
              WH<span>.</span>
            </strong>
            <span className="brand-name">{h.nameLatin}</span>
          </a>
          <nav aria-label={h.navAria}>
            {sections.map((id) => (
              <a
                key={id}
                href={id === 'skills' ? paths.skills : target(id)}
                aria-current={
                  (skills ? 'skills' : active) === id ? 'page' : undefined
                }
              >
                {h.nav[id]}
              </a>
            ))}
          </nav>
          <div className="bar-actions">
            <a
              href={altPath + langHash}
              aria-label={t.toggleAria}
              className="lang-toggle"
            >
              {t.toggleLabel}
            </a>
            <a className="bar-contact" href={target('contact')}>
              {h.contactTop} <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
