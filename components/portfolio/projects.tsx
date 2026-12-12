'use client';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { useT } from '@/lib/i18n';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export function Projects() {
  const t = useT(),
    h = t.home;
  return (
    <>
      {h.cases.items.length > 0 && (
        <>
          <div className="case-label mono">{h.cases.label}</div>
          <div className="case-grid">
            {h.cases.items.map((item, i) => (
              <Dialog key={item.id}>
                <DialogTrigger
                  id={'project-' + item.id}
                  className="project-card case-card"
                >
                  <div className="project-top">
                    <span className="mono">CASE / 0{i + 1}</span>
                    <ArrowUpRight size={20} />
                  </div>
                  <div className="project-content">
                    <span className="project-tag">{item.tag}</span>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                    <div className="project-bottom">
                      <span className="mono">{h.cases.result}</span>
                      <span>
                        {h.projects.viewDetails} <ArrowRight size={15} />
                      </span>
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent
                  className="project-dialog case-dialog"
                  closeLabel={t.closeLabel}
                >
                  <span className="mono">CASE / 0{i + 1}</span>
                  <DialogTitle>{item.title}</DialogTitle>
                  <DialogDescription>{item.summary}</DialogDescription>
                  <div className="case-field">
                    <span className="mono">{h.cases.background}</span>
                    <p>{item.background}</p>
                  </div>
                  <div className="case-field">
                    <span className="mono">{h.cases.problem}</span>
                    <p>{item.problem}</p>
                  </div>
                  <div className="case-field">
                    <span className="mono">{h.cases.action}</span>
                    <p>{item.action}</p>
                  </div>
                  <div className="case-field">
                    <span className="mono">{h.cases.result}</span>
                    <p>{item.result}</p>
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </>
      )}
      <div className="project-grid">
        {h.projects.items.map((project, i) => (
          <Dialog key={project.id}>
            <DialogTrigger
              className="project-card"
              id={'project-' + project.id}
            >
              <div className="project-top">
                <span className="mono">PROJECT / 0{i + 1}</span>
                <ArrowUpRight size={20} />
              </div>
              <div className="project-symbol" aria-hidden="true">
                {project.mark}
              </div>
              <div className="project-content">
                <span className="project-tag">{project.tag}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="project-bottom">
                  <span className="mono">{project.stack}</span>
                  <span>
                    {h.projects.viewDetails} <ArrowRight size={15} />
                  </span>
                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="project-dialog" closeLabel={t.closeLabel}>
              <span className="mono">PROJECT / 0{i + 1}</span>
              <DialogTitle>{project.title}</DialogTitle>
              <DialogDescription>{project.body}</DialogDescription>
              <ul>
                {project.details.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="tags">
                <span>{project.stack}</span>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </>
  );
}
