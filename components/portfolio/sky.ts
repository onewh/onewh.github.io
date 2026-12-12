export function drawSky(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  group: number,
) {
  let seed = 127829;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const tau = 2 * Math.PI,
    R = Math.min(w * (w <= 650 ? 0.249 : 0.169), h * 0.414);
  const x0 = w / 2,
    y0 = h * 0.5;
  const colors = [
    ['#ff9660', '#ff6336', '#ffa65a'],
    ['#92dbff', '#5b7aff', '#68d9ff'],
    ['#e4aaff', '#a456ff', '#fc88ff'],
  ][group];
  const [warm, deep, bright] = colors;
  c.save();
  c.translate(x0, y0);
  const glow = (
    x: number,
    y: number,
    r: number,
    color: string,
    opacity = 1,
  ) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color + 'a0');
    g.addColorStop(0.13, color + '55');
    g.addColorStop(0.45, color + '17');
    g.addColorStop(1, color + '00');
    c.globalAlpha = opacity;
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.globalAlpha = 1;
  };
  c.globalCompositeOperation = 'lighter';
  glow(0, 0, R * 1.88, deep, 0.45);
  glow(-R * 0.65, R * 0.6, R * 1.34, bright, 0.36);
  glow(R * 0.63, -R * 0.68, R * 1.35, deep, 0.43);
  for (let i = 0; i < Math.round((w * h) / 320); i++) {
    const x = (rand() - 0.5) * w,
      y = (rand() - 0.5) * h,
      d = rand() ** 3;
    c.fillStyle = `rgba(226,221,255,${0.12 + 0.68 * d})`;
    c.fillRect(x, y, 0.35 + d, 0.35 + d);
    if (d > 0.975) {
      c.fillRect(x - 1.5, y + 0.25, 4, 0.4);
      c.fillRect(x + 0.25, y - 1.5, 0.4, 4);
    }
  }
  const ellipse = (
    rx: number,
    ry: number,
    rot: number,
    alpha: number,
    dash: number[] = [],
    weight = 0.8,
  ) => {
    c.setLineDash(dash);
    c.globalAlpha = alpha;
    c.strokeStyle = warm;
    c.lineWidth = weight;
    c.beginPath();
    c.ellipse(0, 0, rx, ry, rot, 0, tau);
    c.stroke();
    c.globalAlpha = 1;
  };
  ellipse(R * 1.33, R * 1.33, 0, 0.23, [1, 6]);
  ellipse(R * 1.09, R * 1.09, 0, 0.26);
  for (const [rx, ry, angle, alpha] of [
    [0.49, 0.39, -0.207, 0.43],
    [0.429, 0.389, 0.24, 0.29],
    [0.329, 0.78, -0.18, 0.17],
    [0.46, 0.492, -0.222, 0.19],
  ]) {
    ellipse(rx * w, R * ry, angle, alpha);
    ellipse(rx * w + 5, R * ry + 5, angle, alpha * 0.54, [3, 5]);
  }
  c.setLineDash([]);
  for (let j = 0; j < 144; j++) {
    const n = (j * tau) / 144;
    const p = R * 1.22;
    c.strokeStyle = warm + (j % 6 ? '55' : 'cc');
    c.lineWidth = 0.65;
    c.beginPath();
    c.moveTo(p * Math.cos(n), p * Math.sin(n));
    c.lineTo(
      (p + (j % 6 ? 2 : 5)) * Math.cos(n),
      (p + (j % 6 ? 2 : 5)) * Math.sin(n),
    );
    c.stroke();
  }
  // Particle filaments form the nucleus. The clear centre holds the name.
  for (let i = 0; i < 112; i++) {
    const z = i / 112;
    const a = z * tau;
    c.beginPath();
    for (let j = 0; j <= 320; j++) {
      const p = (j * tau) / 320;
      const d =
        R *
        (0.78 +
          0.185 * Math.sin(p * 3 + a) +
          0.081 * Math.cos(p * 5 - 2 * a) +
          0.038 * Math.cos(7 * p + a) +
          0.02 * Math.sin(p * 17 + a));
      const x = d * Math.cos(p),
        y = d * Math.sin(p) * 0.986;
      if (j) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.globalAlpha = 0.06 + 0.105 * (Math.sin(a * 3.0) * 0.5 + 0.5);
    c.strokeStyle = i % 3 ? deep : warm;
    c.lineWidth = 0.6;
    c.stroke();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 11500; i++) {
    const a = rand() * tau,
      drift = rand(),
      v = rand();
    let d =
      R *
      (0.8 +
        0.149 * Math.sin(a * 3 - 1.3) +
        0.047 * Math.sin(a * 7) +
        0.01 * Math.sin(a * 24) +
        0.35 * (drift - 0.5));
    if (i % 4 === 0) d *= 0.7 + rand() * 0.84;
    const x = d * Math.cos(a),
      y = d * Math.sin(a);
    const size = rand() ** 4 * 1.35 + 0.28;
    c.fillStyle = i % 3 === 0 ? warm : bright;
    c.globalAlpha = (0.21 + v * 0.74) * (1 - Math.abs(drift - 0.5) * 1.52);
    c.fillRect(x, y, size, size);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 46; i++) {
    const p = rand() * tau,
      rx = w * (0.28 + 0.21 * rand()),
      ry = R * (0.26 + 0.35 * rand());
    const angle = i % 2 ? 0.24 : -0.207;
    const x = rx * Math.cos(p),
      y = ry * Math.sin(p);
    const xx = x * Math.cos(angle) - y * Math.sin(angle),
      yy = x * Math.sin(angle) + y * Math.cos(angle);
    if (Math.hypot(xx, yy) < R * 0.85) continue;
    const rr = rand() * 1.98 + 0.42;
    glow(xx, yy, rr * 6, warm, 0.89);
    c.fillStyle = warm;
    c.beginPath();
    c.arc(xx, yy, rr * 0.7, 0, tau);
    c.fill();
  }
  c.restore();
}
