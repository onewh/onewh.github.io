'use client';
import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  FileText,
  Cpu,
  CircuitBoard,
  Layers,
} from 'lucide-react';
import { useT } from '@/lib/i18n';
import { usePaths } from './navigation';
const icons = [CircuitBoard, Cpu, Layers];

export function Hero() {
  const { home: h } = useT();
  const { resume, skills } = usePaths();
  const [index, setIndex] = useState(1);
  const item = h.expertise.cards[index];
  const Icon = icons[index];
  return (
    <section className="hero" id="home" data-section>
      <div className="hero-body">
        <div className="identity">
          <div className="availability">
            <i />
            {h.availability}
            <span />
            {h.location}
          </div>
          <h1>
            {h.name}
            <b>.</b>
          </h1>
          <h2>
            <strong>{h.rolePrefix}</strong>
            <i>/</i>
            {h.role}
          </h2>
          <p>{h.experience.jobs[0].text}</p>
          <div className="hero-actions">
            <a className="primary-action" href={resume}>
              <FileText size={18} />
              {h.secondaryAction}
            </a>
            <a className="secondary-action" href="#contact">
              {h.contactTop}
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
        <fieldset className="exploded" aria-label={h.expertise.title}>
          <picture>
            <source
              type="image/webp"
              srcSet="/chip-small.webp 600w, /chip.webp 1254w"
              sizes="(max-width:760px) 90vw, 58vw"
            />
            <img
              src="/chip.webp"
              alt=""
              width={1254}
              height={1254}
              fetchPriority="high"
            />
          </picture>
          <span className="cross" aria-hidden="true" />
          <span className="cross" aria-hidden="true" />
          {h.expertise.cards.map((card, i) => (
            <button
              key={card.skillId}
              type="button"
              className={`chip-pin pin-${i}`}
              aria-pressed={index === i}
              aria-controls="expertise"
              onClick={() => setIndex(i)}
            >
              <i />
              <span>{card.name}</span>
            </button>
          ))}
        </fieldset>
      </div>
      <div className="focus-strip" id="expertise" aria-live="polite">
        <h3>
          <Icon aria-hidden="true" />
          {item.name}
        </h3>
        <p key={item.skillId}>{item.text}</p>
        <div>
          <a href={skills + '#' + item.skillId}>
            {h.viewSkills}
            <ArrowUpRight size={16} />
          </a>
          <a href="#experience">
            {h.relatedJob}
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
