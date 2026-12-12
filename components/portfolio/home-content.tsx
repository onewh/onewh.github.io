'use client';
import { useState } from 'react';
import {
  ArrowUpRight,
  Mail,
  GraduationCap,
  MoveUpRight,
  Copy,
  Check,
  Orbit,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/i18n';
import { Navigation, usePaths } from './navigation';
import { Hero } from './hero';
import { Experience } from './experience';
import { Projects } from './projects';
function SectionTitle({
  num,
  title,
  en,
}: {
  num: string;
  title: string;
  en: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="section-number">{num}</span>
        <h2>{title}</h2>
      </div>
      <span className="mono">{en}</span>
    </div>
  );
}

export default function HomeContent() {
  const t = useT();

  const { home: h } = t;
  const paths = usePaths();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(h.email);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <div className="site">
      <Navigation />
      <main className="workspace">
        <Hero />
        <section id="experience" data-section className="section-block">
          <SectionTitle num="01" title={h.experience.title} en="EXPERIENCE" />
          <Experience />
        </section>
        <section id="projects" data-section className="section-block">
          <SectionTitle num="02" title={h.projects.title} en="SELECTED WORK" />
          <Projects />
        </section>
        <a href={paths.skills} className="atlas-link">
          <Orbit size={38} strokeWidth={1.25} />
          <span>
            {h.viewSkills}
            <small className="mono">KNOWLEDGE GRAPH</small>
          </span>
          <ArrowUpRight />
        </a>
        <section id="about" data-section className="section-block">
          <SectionTitle num="03" title={h.about.title} en="BEYOND THE ROLE" />
          <div className="about-grid">
            <div className="about-copy">
              <h3>
                {h.about.heading[0]}
                <br />
                <span>{h.about.heading[1]}</span>
              </h3>
              <p>{h.about.p1}</p>
              <p>{h.about.p2}</p>
            </div>
            <div className="education panel">
              <GraduationCap size={29} strokeWidth={1.2} />
              <span className="mono">EDUCATION</span>
              <h3>{h.about.school}</h3>
              <p>{h.about.major}</p>
              <span className="mono education-date">{h.about.period}</span>
            </div>
          </div>
        </section>
        <section id="contact" className="contact-section panel">
          <div>
            <span className="mono">LET’S CONNECT</span>
            <h2>
              {h.contactSection.heading[0]}
              <br />
              {h.contactSection.heading[1]}
              <span>{h.contactSection.period}</span>
            </h2>
            <p>{h.contactSection.text}</p>
          </div>
          <div className="contact-details">
            <a className="email-link" href={`mailto:${h.email}`}>
              {h.email} <MoveUpRight size={23} />
            </a>
            <div className="contact-buttons">
              <a href={`mailto:${h.email}`}>
                <Mail size={16} /> {h.contactSection.send}
              </a>
              <Button variant="ghost" onClick={copyEmail}>
                {copied ? <Check size={16} /> : <Copy size={16} />}{' '}
                {copied ? h.contactSection.copied : h.contactSection.copy}
              </Button>
            </div>
            <output className="copy-status" aria-live="polite">
              {copyError
                ? h.contactSection.copyError
                : copied
                  ? h.contactSection.copySuccess
                  : ''}
            </output>
          </div>
        </section>
        <footer className="footer">
          <span className="mono" suppressHydrationWarning>
            © {new Date().getFullYear()} {h.nameLatin.toUpperCase()}
          </span>
          <span>{h.footer.tagline}</span>
          <a href="#home">{h.footer.backTop}</a>
        </footer>
      </main>
    </div>
  );
}
