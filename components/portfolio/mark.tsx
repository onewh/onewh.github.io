import { useEffect, useRef } from 'react';

const initials =
  'M0 0H174L221 208L280 0H389L448 208L495 0H669L535 500H394L335 311L276 500H134Z M697 0H816V165H925V0H1034Q1100 0 1100 66V434Q1100 500 1034 500H925V335H816V500H563Z';

export function Logo() {
  return (
    <svg className="wh-logo" viewBox="0 0 1100 500" aria-hidden="true">
      <path fill="currentColor" d={initials} />
    </svg>
  );
}

// Each contour is a translated copy of the same monogram. Changing the
// projection with the pointer keeps the foreground lettering stationary.
export function Monogram() {
  const face = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = face.current,
      section = svg?.closest<HTMLElement>('#home');
    if (
      !svg ||
      !section ||
      matchMedia('(prefers-reduced-motion:reduce)').matches
    )
      return;
    const lines = Array.from(svg.querySelectorAll('use'));
    let dx = -0.6,
      dy = 1,
      x = -0.6,
      y = 1,
      raf = 0;
    const draw = () => {
      x += (dx - x) * 0.095;
      y += (dy - y) * 0.095;
      const distance = Math.abs(x - dx) + Math.abs(y - dy);
      if (distance < 0.001) {
        x = dx;
        y = dy;
      }
      lines.forEach((line, i) =>
        line.setAttribute(
          'transform',
          'translate(' +
            ((i + 1) * x * 9).toFixed(2) +
            ' ' +
            ((i + 1) * y * 12).toFixed(2) +
            ')',
        ),
      );
      raf = distance > 0.001 ? requestAnimationFrame(draw) : 0;
    };
    function plan(a: number, b: number) {
      dx = a;
      dy = b;
      if (!raf) raf = requestAnimationFrame(draw);
    }
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = section.getBoundingClientRect();
      plan(
        1.2 - (2 * (e.clientX - r.left)) / r.width,
        1.4 - (0.8 * (e.clientY - r.top)) / r.height,
      );
    };
    const clear = () => plan(-0.6, 1);
    section.addEventListener('pointermove', follow);
    section.addEventListener('pointerleave', clear);
    draw();
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener('pointermove', follow);
      section.removeEventListener('pointerleave', clear);
    };
  }, []);
  return (
    <svg
      ref={face}
      className="monogram"
      aria-hidden="true"
      viewBox="0 0 1100 500"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
    >
      <defs>
        <path id="wh-face" d={initials} />
      </defs>
      {Array.from({ length: 9 }, (_, i) => (
        <use
          key={i}
          href="#wh-face"
          opacity={Math.pow(1 - (i + 1) / 10, 0.97)}
          transform={`translate(0 ${(i + 1) * 12})`}
        />
      ))}
      <path d={initials} className="face" stroke="none" />
    </svg>
  );
}
