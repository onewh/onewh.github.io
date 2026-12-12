// All geometry in a 760 x 608 viewBox. The static particle layer is painted
// once. CSS moves the filaments and orbit lights without a per-frame redraw.
const tau = Math.PI * 2;
function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function halo(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  hue: string,
  a: number,
) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hue + 'ee');
  g.addColorStop(0.15, hue + '77');
  g.addColorStop(0.44, hue + '26');
  g.addColorStop(1, hue + '00');
  c.globalAlpha = a;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function spark(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  halo(c, x, y, r * 3, '#ff9540', 0.52);
  c.globalAlpha = 0.92;
  c.fillStyle = '#ffefdc';
  c.beginPath();
  c.moveTo(x - r, y);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    c.quadraticCurveTo(x, y, x + r * Math.sin(a), y - r * Math.cos(a));
  }
  c.fill();
}

export function field(el: HTMLCanvasElement) {
  const c = el.getContext('2d');
  if (!c) return;
  const rand = seeded(2604);
  const w = 1800,
    h = 900;
  el.width = w * 2;
  el.height = h * 2;
  c.scale(2, 2);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2900; i++) {
    const x = rand() * w,
      y = rand() * h,
      s = rand() ** 5;
    c.globalAlpha = (0.18 + 0.64 * s) * (0.44 + (0.56 * x) / w);
    c.fillStyle = i % 3 ? '#dedffb' : '#ffd3ac';
    c.fillRect(x, y, 0.4 + s * 1.32, 0.4 + s * 1.32);
    if (s > 0.987 && x > 580) spark(c, x, y, rand() * 3 + 1.6);
  }
}
export function nebula(el: HTMLCanvasElement) {
  const c = el.getContext('2d');
  if (!c) return;
  const rand = seeded(18854);
  const normal = () => rand() + rand() + rand() + rand() - 2;
  el.width = 1520;
  el.height = 1216;
  c.setTransform(2, 0, 0, 2, 760, 608);
  c.globalCompositeOperation = 'lighter';

  halo(c, -36, 0, 310, '#ff6130', 0.18);
  for (const [x, y, r] of [
    [99, -89, 179],
    [-130, 60, 136],
    [73, 120, 112],
    [-42, -127, 102],
  ]) {
    halo(c, x, y, r, '#ff541b', 0.26);
  }
  // A loosely twisted, pleated ribbon. Keep negative space around the initials.
  function ribbon(a: number, v: number) {
    const wave =
      a * 3 + v + 0.48 * Math.sin(a * 5 + v) + 0.19 * Math.sin(a * 9 - 2 * v);
    const d =
      158 +
      33 * Math.sin(wave) +
      16 * Math.cos(5 * a - 2 * v) +
      8 * Math.sin(a * 6 + v) +
      3 * Math.cos(12 * a + v);
    const t = a + 0.065 * Math.cos(4 * a + v) + 0.05 * Math.sin(3 * a - 2 * v);
    return [d * Math.cos(t), d * Math.sin(t) * 0.991];
  }
  for (let i = 0; i < 126; i++) {
    const v = (tau * i) / 126;
    c.beginPath();
    for (let j = 0; j <= 480; j++) {
      const [x, y] = ribbon((tau * j) / 480, v);
      if (j) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.globalAlpha = 0.045 + 0.074 * (0.5 + 0.5 * Math.cos(v * 4));
    c.strokeStyle = i % 4 ? '#ff672d' : '#ffb36d';
    c.lineWidth = i % 10 ? 0.55 : 0.88;
    c.stroke();
  }
  for (let i = 0; i < 26500; i++) {
    const a = tau * rand(),
      v = tau * rand();
    let [x, y] = ribbon(a, v);
    const dispersed = i % 5 === 0;
    const jitter = dispersed ? 44 : 1 + rand() ** 4 * 15;
    x += normal() * jitter;
    y += normal() * jitter;
    const strength = rand() ** 4;
    const r = 0.26 + strength * (dispersed ? 1.9 : 1.3);
    if (strength > 0.9 && i % 19 === 0)
      halo(c, x, y, 6 + r * 4, '#ff6722', 0.45);
    c.globalAlpha = (0.2 + 0.67 * rand()) * (dispersed ? 0.67 : 0.87);
    c.fillStyle =
      i % 13 === 0 ? '#fff2dc' : i % 4 === 0 ? '#ff8646' : '#ffad66';
    c.fillRect(x, y, r, r);
  }
  // A second, narrower stream of hot particles threads through the first.
  for (let i = 0; i < 5900; i++) {
    const a = rand() * tau;
    const r =
      163 +
      35 * Math.sin(a * 3 + 0.32) +
      10 * Math.sin(a * 6 + 0.32) +
      normal() * (6 + 19 * rand());
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    const s = 0.4 + rand() ** 3 * 1.4;
    c.globalAlpha = 0.2 + rand() * 0.58;
    c.fillStyle = '#ffa65e';
    c.fillRect(x, y, s, s);
  }
  for (let k = 0; k < 56; k++) {
    const a = rand() * tau,
      r = 125 + rand() * 127;
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    if (k % 5 === 0) spark(c, x, y, 3 + rand() * 6);
    else {
      halo(c, x, y, 13, '#ff7c28', 0.6);
      c.globalAlpha = 0.96;
      c.fillStyle = '#ffffed';
      c.beginPath();
      c.arc(x, y, 0.7 + rand(), 0, tau);
      c.fill();
    }
  }
}
