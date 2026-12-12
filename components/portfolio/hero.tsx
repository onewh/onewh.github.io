import { useEffect, useRef, type CSSProperties } from 'react';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  CarFront,
  Code2,
  Cpu,
  FileText,
  MapPin,
} from 'lucide-react';
import { useT, dict } from '@/lib/i18n';
import { openInline, useLocation, selectSkill } from './route';
import { Monogram } from './mark';
import { field, nebula } from './nebula';

const branches = [
  { id: 'fae', x: 140, y: 109, Icon: Cpu },
  { id: 'auto', x: 125, y: 459, Icon: CarFront },
  { id: 'software', x: 668, y: 234, Icon: Code2 },
];
const orbits = [
  [344, 88, -22.63],
  [316, 124, 33.8],
  [297, 120, -32.5],
  [267, 179, 74],
];

function Paths() {
  return (
    <svg viewBox="0 0 760 608" className="paths" aria-hidden="true">
      <g transform="translate(380 304)" stroke="currentColor" fill="none">
        <circle r="239" strokeDasharray="1 7" opacity=".34" />
        <circle r="215" opacity=".2" strokeWidth=".65" />
        {Array.from({ length: 96 }, (_, i) => (
          <path
            key={i}
            transform={'rotate(' + i * 3.75 + ')'}
            d={'M0 -229v' + (i % 8 === 0 ? 8 : 2)}
            opacity={i % 8 === 0 ? 0.6 : 0.3}
          />
        ))}
        {orbits.map(([rx, ry, angle], i) => (
          <g key={rx} transform={'rotate(' + angle + ')'}>
            <ellipse
              rx={rx}
              ry={ry}
              strokeWidth={i < 2 ? 1 : 0.8}
              opacity={i < 2 ? 0.56 : 0.28}
            />
            <ellipse
              rx={rx + 6}
              ry={ry + 6}
              strokeDasharray="1.5 6"
              opacity={i < 2 ? 0.53 : 0.28}
            />
            <ellipse
              className="satellite"
              rx={rx}
              ry={ry}
              pathLength="100"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeDasharray="0.05 99.95"
              stroke="#fff1d5"
              style={{
                animationDuration: 19 + i * 4 + 's',
                animationDelay: -7 - i * 10 + 's',
              }}
            />
          </g>
        ))}
        {[
          [241, 117, 6],
          [-279, -39, 6],
          [-38, 257, 5],
          [99, -247, 7],
          [308, -172, 4],
          [-230, 221, 3],
          [-84, -208, 3],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
            fill="#ffe6c9"
            stroke="none"
            d="M0-1Q.04-.04 1 0Q.04.04 0 1Q-.04.04-1 0Q-.04-.04 0-1"
          />
        ))}
      </g>
    </svg>
  );
}
export function Cover({
  selected,
  choose,
}: {
  selected: string;
  choose: (id: string) => void;
}) {
  const { home: h, graph: g } = useT();
  const { en } = useLocation();
  const name = en ? dict.zh.home.name : h.name;
  const [first, ...last] = h.nameLatin.split(' ');
  const group = g.skills.find((s) => s.id === selected)?.group;
  const branch = Math.max(
    0,
    branches.findIndex((b) => b.id === group),
  );
  function pick(id: string) {
    choose(id);
    if (location.hash.startsWith('#skill-')) selectSkill(id);
  }
  const sky = useRef<HTMLCanvasElement>(null),
    dust = useRef<HTMLCanvasElement>(null),
    hero = useRef<HTMLElement>(null);
  useEffect(() => {
    field(sky.current!);
    nebula(dust.current!);
    const observer = new IntersectionObserver(([entry]) =>
      hero.current?.classList.toggle('rest', !entry.isIntersecting),
    );
    observer.observe(hero.current!);
    return () => observer.disconnect();
  }, []);
  const { id, Icon } = branches[branch];
  const skill = g.skills.find((s) => s.id === id)!;
  const others = g.skills.filter((s) => s.group === id && s.id !== id);
  const target = '#skill-' + id;
  return (
    <section ref={hero} className="cover" id="home" data-branch={id}>
      <canvas ref={sky} className="sky" aria-hidden="true" />
      <div className="frame hero">
        <div className="identity">
          <div className="status">
            <i />
            {h.availability}
            <span />
            <MapPin size={14} strokeWidth={1.6} />
            {h.location}
          </div>
          <h1 className="name" aria-label={h.nameLatin + ' · ' + name}>
            <span>{first}</span>
            <span>
              {last.join(' ')}
              <em>.</em>
            </span>
          </h1>
          <div className="role">
            <b lang="zh-CN">{name}</b>
            <i />
            <span>
              <strong>{h.rolePrefix}</strong> <small>/</small> {h.role}
            </span>
          </div>
          <p className="intro">{h.experience.jobs[0]?.text}</p>
          <div className="cta">
            <a className="solid" href="#resume" onClick={openInline}>
              <FileText size={18} />
              {h.secondaryAction}
            </a>
            <a className="outline" href="#contact">
              {h.contactTop}
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
        <section className="orrery" aria-label={g.legendAria}>
          <canvas className="nebula" ref={dust} aria-hidden="true" />
          <Paths />
          <a
            href={target}
            className="nucleus"
            aria-label={h.viewSkills}
            title={g.heading}
          >
            <Monogram />
          </a>
          {branches.map(({ x, y, id }, index) => (
            <button
              key={id}
              type="button"
              onClick={() => pick(id)}
              aria-pressed={index === branch}
              aria-controls="focus-detail"
              className={'beacon beacon-' + id}
              style={
                { '--x': x / 7.6 + '%', '--y': y / 6.08 + '%' } as CSSProperties
              }
            >
              <i />
              <span>{g.legend[index]}</span>
            </button>
          ))}
        </section>
      </div>
      <div className="frame focus-bar" id="focus-detail">
        <div className="focus-copy" aria-live="polite">
          <div className="focus-name">
            <Icon size={26} strokeWidth={1.6} />
            <b>{g.legend[branch]}</b>
          </div>
          <div className="topics" key={id}>
            {others.map((s) => {
              const info = h.expertise.cards.find((c) => c.skillId === s.id);
              return (
                <a
                  key={s.id}
                  href={'#skill-' + s.id}
                  title={info?.text ?? s.description}
                >
                  {info && !en ? info.name : s.short || s.label}
                </a>
              );
            })}
          </div>
        </div>
        <div className="follow">
          <a href={target}>
            {h.viewSkills}
            <ArrowDownRight size={17} />
          </a>
          <a
            onClick={openInline}
            href={skill.jobId ? '#job-' + skill.jobId : '#experience'}
          >
            {en ? 'Experience' : h.relatedJob}
            <ArrowDown size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
