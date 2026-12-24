// Soft, depth-of-field snow. Quiet when the page is still, heavier when you scroll,
// and a full gust when the page turns. One canvas, no libraries.
(() => {
  const cv = document.getElementById('snow');
  const cx = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, D = 1, flakes = [], puffs = [], raf = 0, last = 0;
  let level = 0, target = .2, wind = 0, windTo = 0, slow = 0, scrollV = 0, lastY = scrollY;

  // --- sprites, drawn once at high resolution
  const make = (s, fn) => { const c = document.createElement('canvas'); c.width = c.height = s; fn(c.getContext('2d'), s / 2); return c; };
  const soft = stops => make(96, (g, r) => {
    const q = g.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([o, a]) => q.addColorStop(o, `rgba(255,250,246,${a})`));
    g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2);
  });
  const crisp = soft([[0, 1], [.35, .95], [.62, .4], [1, 0]]);
  const fluffy = soft([[0, .9], [.3, .62], [.65, .2], [1, 0]]);
  const bokeh = soft([[0, .34], [.62, .3], [.82, .16], [1, 0]]);
  const crystal = seed => make(128, (g, r) => {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const arms = Array.from({ length: 5 }, (_, i) => ({ at: .2 + i * .155, len: (.34 - i * .045) * (.6 + rnd() * .7) }));
    g.translate(r, r); g.strokeStyle = 'rgba(255,252,250,.95)'; g.lineCap = 'round';
    g.shadowColor = 'rgba(255,255,255,.6)'; g.shadowBlur = 3;
    for (let k = 0; k < 6; k++) {
      g.save(); g.rotate(k * Math.PI / 3);
      g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * .9); g.stroke();
      g.lineWidth = 1.7;
      for (const a of arms) for (const d of [-1, 1]) {
        g.beginPath(); g.moveTo(0, -r * a.at);
        g.lineTo(d * r * a.len * .86, -r * (a.at + a.len * .5)); g.stroke();
      }
      g.restore();
    }
  });
  const crystals = [crystal(11), crystal(77), crystal(4021)];

  const seedFlake = (f = {}) => {
    const z = Math.random();
    f.z = z; f.x = Math.random() * W; f.y = Math.random() * H;
    f.p = Math.random() * 6.28; f.w = .4 + Math.random() * .9;
    f.r = Math.random() * 6.28; f.vr = (Math.random() - .5) * .9;
    if (z > .93) { f.img = bokeh; f.s = 22 + Math.random() * 26; f.a = .55; }
    else if (z > .82) { f.img = crystals[Math.random() * 3 | 0]; f.s = 9 + Math.random() * 9; f.a = .9; }
    else if (z > .5) { f.img = fluffy; f.s = 5 + Math.random() * 6; f.a = .85; }
    else { f.img = crisp; f.s = 1.8 + z * 5; f.a = .35 + z; }
    f.v = 22 + z * 74;
    return f;
  };

  function size() {
    D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * D; cv.height = H * D;
    const n = Math.round(Math.min(230, Math.max(110, W * H / 5200)));
    flakes = Array.from({ length: n }, () => seedFlake());
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const raw = (t - last) / 1000; last = t;
    const dt = Math.min(raw, .05);
    // If a device struggles, quietly use fewer flakes.
    if (raw > .024 && raw < .2) { if (++slow > 50 && flakes.length > 60) { flakes.length = Math.round(flakes.length * .75); slow = 0; } }
    else slow = Math.max(0, slow - 1);

    const y = scrollY, dy = Math.max(-H * .3, Math.min(H * .3, y - lastY)); lastY = y;
    scrollV += (Math.abs(dy) / Math.max(dt, .008) - scrollV) * Math.min(1, dt * 6);
    const want = Math.max(target, Math.min(1, .2 + scrollV / 1500));
    level += (want - level) * Math.min(1, dt * (want > level ? 5 : .9));
    wind += (windTo - wind) * Math.min(1, dt * 3.2);

    cx.setTransform(D, 0, 0, D, 0, 0);
    cx.clearRect(0, 0, W, H);
    const on = level * flakes.length, blow = Math.abs(wind);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i], show = Math.min(1, Math.max(0, (on - i) / 10));
      f.p += dt * f.w;
      f.x += (Math.sin(f.p) * 14 + wind * (.35 + f.z)) * dt;
      f.y += f.v * (1 + blow / 900) * dt - dy * (.12 + f.z * .55);
      f.r += f.vr * dt;
      const m = f.s;
      const h = H + m * 2, w = W + m * 2;   // wrap around, keeping the spacing
      f.y = ((f.y + m) % h + h) % h - m; f.x = ((f.x + m) % w + w) % w - m;
      if (!show) continue;
      cx.globalAlpha = f.a * show;
      draw(f, f.x, f.y, f.s);
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const f = puffs[i]; f.t += dt;
      if (f.t > f.life) { puffs.splice(i, 1); continue; }
      f.vx *= 1 - 2.4 * dt; f.vy = f.vy * (1 - 2.2 * dt) + 60 * dt;
      f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt;
      cx.globalAlpha = .9 * (1 - f.t / f.life);
      draw(f, f.x, f.y, f.s);
    }
    cx.globalAlpha = 1;
  }
  function draw(f, x, y, s) {
    if (f.img === crisp || f.img === fluffy || f.img === bokeh) cx.drawImage(f.img, x - s / 2, y - s / 2, s, s);
    else { cx.save(); cx.translate(x, y); cx.rotate(f.r); cx.drawImage(f.img, -s / 2, -s / 2, s, s); cx.restore(); }
  }

  let gustT;
  window.Snow = {
    // The page turns: snow sweeps sideways, then settles.
    gust(dir = 1, ms = 900) {
      if (calm) return;
      target = 1; windTo = dir * 1250; clearTimeout(gustT);
      gustT = setTimeout(() => { target = .2; windTo = 0; }, ms);
    },
    puff(x, y, n = 16) {
      if (calm) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28, v = 60 + Math.random() * 210;
        puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - 70, r: a, s: 3 + Math.random() * 9, t: 0, life: .7 + Math.random() * .7, img: i % 4 ? fluffy : crystals[i % 3] });
      }
    }
  };

  if (calm) return;
  size();
  let rw = W;
  addEventListener('resize', () => { if (innerWidth !== rw || innerHeight > H) { rw = innerWidth; size(); } });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  last = performance.now(); raf = requestAnimationFrame(frame);
})();
