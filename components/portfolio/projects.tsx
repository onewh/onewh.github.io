import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { Sheet } from './navigation';
import { Title } from './title';
import { openInline, useLocation, goTo, closePanel } from './route';

function Car() {
  return (
    <svg className="drawing car" viewBox="0 0 320 150" aria-hidden="true">
      <defs>
        <linearGradient id="beam" x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#fff" stopOpacity=".8" />
          <stop offset="1" stopColor="#bce8ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="wind">
        <path d="M-14 68H22 M-44 85H6 M-7 94H20 M77 34H49 M17 34H35 M204 34H227 M220 26H251" />
      </g>
      <path className="road" d="M-9 121H329" strokeDasharray="72 10 4 5 24 7" />
      <path
        className="road secondary"
        d="M22 130H275"
        strokeDasharray="18 54 16 12 4 18"
      />
      <g className="vehicle">
        <path d="M60 104H35L23 100Q16 99 23 90L28 73L26 65L21 58L67 55Q106 32 150 37Q170 38 214 62Q258 62 285 78L298 92L296 104L266 107 M214 106H111" />
        <path
          className="glass"
          d="M68 63Q99 42 141 43Q162 43 195 64Z M124 44L117 63 M127 44L122 63"
        />
        <path d="M214 66Q168 86 122 90L98 69 M120 70H132 M233 69Q248 68 260 72 M112 99H209 M284 97L294 96 M25 93H45 M187 66L184 83" />
        <path
          className="beam"
          fill="url(#beam)"
          stroke="none"
          d="M285 82L362 74V98L286 86Z"
        />
        <path d="M284 79L266 77L277 85H291" className="lamp" />
        <path d="M27 70L47 73L56 70" className="tail" />
        {[85, 240].map((x) => (
          <g key={x} transform={'translate(' + x + ' 98)'}>
            <path d="M-25 4 A25 25 0 1 1 25 4" opacity=".48" />
            <circle r="22" />
            <circle r="14" />
            <g className="rim">
              {[0, 72, 144, 216, 288].map((a) => (
                <path
                  key={a}
                  transform={'rotate(' + a + ')'}
                  d="M-2 -4L-6 -12L2 -10L2 -4"
                />
              ))}
            </g>
            <circle r="3.5" />
          </g>
        ))}
      </g>
    </svg>
  );
}

function Press() {
  return (
    <svg className="drawing press" viewBox="0 0 320 150" aria-hidden="true">
      <g className="backpage">
        <rect x="77" y="23" width="153" height="112" rx="3" />
        <path d="M84 31V124 M93 33H219 M93 40H151 M93 50H218 M93 58H218 M93 66H218 M93 74H218 M93 82H218 M93 92H218 M93 100H218 M93 108H218 M93 116H218" />
      </g>
      <g className="middlepage">
        <rect x="83" y="20" width="153" height="112" rx="3" />
        <path d="M94 28H226 M94 35H164 M94 47H226 M94 55H226 M94 63H226 M94 71H226 M94 79H226 M94 89H226 M94 97H226 M94 105H226 M94 113H226 M94 121H226" />
      </g>
      <g className="frontpage">
        <path
          fill="var(--tile)"
          d="M90 17H221L242 38V121Q242 128 235 128H96Q90 128 90 122Z"
        />
        <path className="fold" d="M221 17V38H242" />
        <path d="M100 31H135M203 31H213 M100 41H213 M100 50H231 M100 63H162V102H100Z M100 102L119 81L133 95L144 75L162 102 M100 114H231" />
        <circle cx="112" cy="73" r="4" />
        <path
          className="news-lines"
          d="M174 64H231 M174 74H231 M174 84H231 M174 94H231 M174 103H207"
        />
      </g>
    </svg>
  );
}
export function Projects() {
  const { home: h } = useT();
  const { hash, en } = useLocation();
  const items = [...h.cases.items, ...h.projects.items];
  const item = items.find((p) => hash === 'project-' + p.id);
  const close = closePanel;
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia('(hover:none)').matches) return;
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) target.classList.add('in-view');
          else target.classList.remove('in-view');
        }),
      { threshold: 0.52 },
    );
    grid
      .current!.querySelectorAll('.tile')
      .forEach((tile) => obs.observe(tile));
    return () => obs.disconnect();
  }, []);
  return (
    <section id="projects" className="block projects">
      <Title label={h.projects.title} index="02">
        Work
      </Title>
      <div className="editions" ref={grid}>
        {items.map((p) => (
          <button
            id={'project-' + p.id}
            key={p.id}
            onClick={() => goTo('#project-' + p.id)}
            className="tile"
            aria-haspopup="dialog"
          >
            <span className="read">
              <span>{h.projects.viewDetails}</span>
              <ArrowRight size={19} />
            </span>
            <span className="tile-type">{p.tag}</span>
            <b>{p.title}</b>
            {p.id === 'auto8891' ? (
              <Car />
            ) : p.id === 'news' ? (
              <Press />
            ) : (
              <span className="abstract" aria-hidden="true">
                ✳
              </span>
            )}
            <span className="caption">
              {'description' in p ? p.description : p.summary}
            </span>
          </button>
        ))}
      </div>
      {item && (
        <Sheet close={close} title={item.title} layout="case">
          <div className="tile-type">{item.tag}</div>
          <h2>{item.title}</h2>
          {'description' in item ? (
            <>
              <p>{item.body}</p>
              <ul>
                {item.details.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <b>{item.stack}</b>
            </>
          ) : (
            <>
              {(['background', 'problem', 'action', 'result'] as const).map(
                (key) => (
                  <div key={key}>
                    <h3>{h.cases[key]}</h3>
                    <p>{item[key]}</p>
                  </div>
                ),
              )}
            </>
          )}
          {item.jobId && (
            <a
              className="underline"
              onClick={openInline}
              href={'#job-' + item.jobId}
            >
              {en ? 'See experience' : '查看相关经历'} ↑
            </a>
          )}
        </Sheet>
      )}
    </section>
  );
}
