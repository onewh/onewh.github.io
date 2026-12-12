'use client';

import {
  useRef,
  useState,
  useEffect,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import {
  ArrowUpRight,
  RotateCcw,
  Cpu,
  Code2,
  CarFront,
  FileText,
} from 'lucide-react';
import { useT, type Dict } from '@/lib/i18n';
import { Navigation, usePaths } from './navigation';
import { drawSky } from './sky';
import './skill-graph.css';

type Skill = Dict['graph']['skills'][number];
const groups = ['fae', 'auto', 'software'];
const hubs = [
  [25, 28],
  [25, 72],
  [74, 50],
];
const icons = [Cpu, CarFront, Code2];

function Sky({ group }: { group: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { clientWidth: w, clientHeight: h } = canvas;
        const context = canvas.getContext('2d');
        if (!context || !w || !h) return;
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = w * scale;
        canvas.height = h * scale;
        context.scale(scale, scale);
        drawSky(context, w, h, group);
      });
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [group]);
  return <canvas ref={ref} aria-hidden="true" className="star-field" />;
}

// Keep the three branches in separate arcs. Added leaves divide the arc evenly.
function placeNodes(skills: Skill[]) {
  const coords = new Map<string, number[]>([['wang', [50, 50]]]);
  let rows = 5;
  groups.forEach((group, i) => {
    coords.set(group, hubs[i]);
    const leaves = skills.filter((x) => x.group === group && x.id !== group);
    const right = i === 2;
    rows = Math.max(rows, leaves.length * (right ? 1 : 2));
    leaves.forEach((x, j) => {
      const fraction = leaves.length === 1 ? 0 : j / (leaves.length - 1) - 0.5;
      const dx = 8.3 + Math.abs(fraction) * 5;
      coords.set(x.id, [
        right ? 100 - dx : dx,
        hubs[i][1] + fraction * (right ? 73 : 28),
      ]);
    });
  });
  return { coords, rows };
}
function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}
const defaultId = () => 'fae';
const currentId = () => window.location.hash.slice(1) || defaultId();

export default function SkillGraph() {
  const { graph: g, home: h } = useT();
  const { home, resume } = usePaths();
  const selected = useSyncExternalStore(subscribe, currentId, defaultId);
  const [hover, setHover] = useState('');
  const active =
    g.skills.find((s) => s.id === selected) ??
    g.skills.find((s) => s.id === 'fae')!;
  const group = Math.max(groups.indexOf(active.group), 0);
  const { coords, rows } = placeNodes(g.skills);
  const edges = g.skills.flatMap((s) => s.links.map((to) => [s.id, to]));
  const related = (id: string) =>
    g.skills.filter(
      (s) =>
        s.links.includes(id) ||
        (s.id !== id &&
          g.skills.find((n) => n.id === id)?.links.includes(s.id)),
    );
  const emphasize = hover || active.id;
  const near = new Set(related(emphasize).map((s) => s.id));
  const job = h.experience.jobs.find((j) => j.id === active.jobId);
  const title = (s: Skill) => (s.id === 'wang' ? h.name : s.label);
  const select = (id: string) => {
    setHover('');
    window.location.hash = id;
  };
  const leaves = g.skills.filter(
    (s) => s.group === groups[group] && s.id !== s.group,
  );
  return (
    <div className="atlas" data-branch={groups[group]}>
      <Navigation skills selected={active.id} />
      <main id="map">
        <div className="atlas-heading">
          <div>
            <span className="mono">KNOWLEDGE GRAPH</span>
            <h1>{g.heading}</h1>
          </div>
          <div className="atlas-tools">
            <a href={resume}>
              <FileText size={16} />
              {h.secondaryAction}
            </a>
            <button
              type="button"
              aria-label={g.resetAria}
              title={g.resetAria}
              onClick={() => select('fae')}
            >
              <RotateCcw size={17} />
            </button>
          </div>
        </div>
        <fieldset
          className="star-map"
          aria-label={g.panelAria}
          style={{ '--rows': rows } as CSSProperties}
        >
          <Sky group={group} />
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="star-edges"
          >
            {edges.map(([from, to]) => {
              const a = coords.get(from),
                b = coords.get(to);
              if (!a || !b) return null;
              const hub =
                from === 'wang' ||
                to === 'wang' ||
                (groups.includes(from) && groups.includes(to));
              const activeEdge = from === emphasize || to === emphasize;
              const betweenLeaves =
                !groups.includes(from) && !groups.includes(to) && !hub;
              const bend = betweenLeaves ? (a[0] > 50 ? 10 : -10) : 0;
              return (
                <path
                  key={from + '-' + to}
                  className={`${hub ? 'hub-edge' : 'leaf-edge'}${activeEdge ? ' lit' : ''}`}
                  d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2 + bend} ${(a[1] + b[1]) / 2 - 2} ${b[0]} ${b[1]}`}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>
          {g.skills.map((s) => {
            const point = coords.get(s.id);
            if (!point) return null;
            const core = s.id === 'wang',
              idx = groups.indexOf(s.id),
              hub = idx >= 0;
            const Icon = icons[idx];
            return (
              <button
                type="button"
                key={s.id}
                className={`star-node ${core ? 'star-core' : hub ? 'star-hub' : 'star-leaf'}${near.has(s.id) ? ' near' : ''}`}
                data-node={s.id}
                aria-pressed={active.id === s.id}
                aria-controls="node-info"
                style={{ left: point[0] + '%', top: point[1] + '%' }}
                onClick={() => select(s.id)}
                onMouseEnter={() => setHover(s.id)}
                onMouseLeave={() => setHover('')}
                onFocus={() => setHover(s.id)}
                onBlur={() => setHover('')}
              >
                {core ? (
                  <>
                    {h.name}
                    <small>{h.rolePrefix}</small>
                  </>
                ) : hub ? (
                  <>
                    <i>
                      <Icon size={18} />
                    </i>
                    {g.legend[idx]}
                  </>
                ) : (
                  <>
                    <i />
                    {s.short || s.label}
                  </>
                )}
              </button>
            );
          })}
        </fieldset>
        <div className="atlas-detail" id="node-info">
          <fieldset className="atlas-list" aria-label={g.legendAria}>
            {leaves.map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => select(s.id)}
                aria-pressed={s.id === active.id}
              >
                {s.label}
              </button>
            ))}
          </fieldset>
          <div className="node-main">
            <div aria-live="polite">
              <h2>{title(active)}</h2>
              <p>{active.description}</p>
            </div>
            {job ? (
              <a href={home + '#job-' + job.id}>
                {h.relatedJob} <ArrowUpRight size={16} />
                <span>{job.company}</span>
              </a>
            ) : (
              <a href={home + '#about'}>
                {h.about.title}
                <ArrowUpRight size={16} />
              </a>
            )}
          </div>
          <div className="connections">
            <span>{g.related}</span>
            {related(active.id).map((s) => (
              <button type="button" key={s.id} onClick={() => select(s.id)}>
                {title(s)}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
