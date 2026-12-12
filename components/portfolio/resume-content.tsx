'use client';
import { Button } from '@/components/ui/button';
import { useLang, useT } from '@/lib/i18n';

export default function ResumeContent({
  onBack,
  onLanguage,
}: {
  onBack?: () => void;
  onLanguage?: () => void;
}) {
  const t = useT();
  const { lang, altPath } = useLang();
  const r = t.resume;
  const h = t.home;
  return (
    <main className="resume-page">
      <div className="resume-tools">
        <a
          onClick={
            onBack
              ? (e) => {
                  e.preventDefault();
                  onBack();
                }
              : undefined
          }
          href={lang === 'zh' ? '/' : '/en'}
        >
          {r.back}
        </a>
        <div className="resume-tools-group">
          <a
            onClick={
              onLanguage
                ? (e) => {
                    e.preventDefault();
                    onLanguage();
                  }
                : undefined
            }
            className="lang-toggle"
            href={altPath}
            aria-label={t.toggleAria}
          >
            {t.toggleLabel}
          </a>
          <Button onClick={() => window.print()}>{r.print}</Button>
        </div>
      </div>
      <article className="resume-sheet">
        <header>
          <h1>{t.home.name}</h1>
          <p className="resume-role">
            {h.rolePrefix} / {h.role}
          </p>
          <a href={`mailto:${h.email}`}>{h.email}</a>
          <p className="resume-meta">{r.meta}</p>
        </header>
        <section>
          <h2>{r.profile}</h2>
          <p>{r.summary}</p>
        </section>
        <section>
          <h2>{r.work}</h2>
          {h.experience.jobs.map((job) => (
            <div className="resume-job" key={job.id}>
              <h3>
                {job.company} <span>{job.period}</span>
              </h3>
              <h4>{job.role}</h4>
              {job.text && <p>{job.text}</p>}
              {job.bullets.length > 0 && (
                <ul>
                  {job.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
        <section>
          <h2>{r.education}</h2>
          <h3>
            {h.about.school} <span>{h.about.period}</span>
          </h3>
          <p>{h.about.major}</p>
        </section>
        <section>
          <h2>{r.skills}</h2>
          {r.skillGroups.map((group) => (
            <div className="resume-job" key={group.name}>
              <h3>{group.name}</h3>
              <p>{group.text}</p>
            </div>
          ))}
        </section>
        <section>
          <h2>{r.areas}</h2>
          <p>{r.areasText}</p>
        </section>
      </article>
    </main>
  );
}
