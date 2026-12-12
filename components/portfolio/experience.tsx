import { useEffect } from 'react';
import { ArrowDownRight, Plus } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { openInline, useLocation } from './route';
import { Title } from './title';
export function Experience() {
  const { home: h, graph } = useT();
  const { hash, en } = useLocation();
  useEffect(() => {
    if (hash.startsWith('job-')) {
      const item = document.getElementById(hash) as HTMLDetailsElement | null;
      if (item) item.open = true;
    }
  }, [hash]);
  return (
    <section id="experience" className="block career">
      <Title label={h.experience.title} index="01">
        Experience
      </Title>
      {h.experience.jobs.map((j, i) => {
        const skills = graph.skills.filter((s) => s.jobId === j.id);
        return (
          <details id={'job-' + j.id} key={j.id} open={i === 0}>
            <summary>
              <span>{j.period}</span>
              <b>{j.company}</b>
              <span>{j.role}</span>
              <Plus size={23} strokeWidth={1.6} />
            </summary>
            <div className="story">
              <p>{j.text}</p>
              {j.bullets.length > 0 && (
                <ul>
                  {j.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              <div className="related">
                {skills.map((s) => (
                  <a key={s.id} href={'#skill-' + s.id}>
                    {s.label}
                    <ArrowDownRight size={15} />
                  </a>
                ))}
              </div>
            </div>
          </details>
        );
      })}
      <div className="career-links">
        <a className="underline" href="#resume" onClick={openInline}>
          {h.secondaryAction}
        </a>
        <a href="#skills" className="underline">
          {en ? 'Browse skills' : '查看全部技能'} ↓
        </a>
      </div>
    </section>
  );
}
