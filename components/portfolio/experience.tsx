'use client';
import { ArrowUpRight } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { usePaths } from './navigation';
export function Experience() {
  const { home: h, graph } = useT();
  const paths = usePaths();
  return (
    <div className="timeline">
      {h.experience.jobs.map((job, i) => {
        const linked = graph.skills.filter((s) => s.jobId === job.id);
        const work = [...h.cases.items, ...h.projects.items].filter(
          (p) => p.jobId === job.id,
        );
        return (
          <article key={job.id} id={'job-' + job.id} className="career">
            <div className="career-date mono">
              {job.period}
              {i === 0 && <span>{h.experience.currentBadge}</span>}
            </div>
            <div className="career-main">
              <div className="career-title">
                <h3>{job.company}</h3>
                <span>{job.role}</span>
              </div>
              <p>{job.text}</p>
              <div className="career-links">
                {job.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
                {linked.length > 0 && (
                  <a href={paths.skills + '#' + linked[0].id}>
                    {h.relatedSkills} <ArrowUpRight size={15} />
                  </a>
                )}
                {work.map((p) => (
                  <a key={p.id} href={'#project-' + p.id}>
                    {p.title} <ArrowUpRight size={15} />
                  </a>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
