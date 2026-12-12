/* ============================================================
   Arabic Letter Confetti — انفجار الحروف العربية الملونة (Canvas + JS)
   حروف عربية حقيقية، ألوان وأحجام متنوعة، انتشار ودوران وجاذبية،
   لمعان ونجوم، مدة نحو ثانيتين، ولا يحجب الأزرار (pointer-events:none)
   ============================================================ */
(function () {
  const cv = document.getElementById('fx');
  const c = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [], raf = 0, last = 0;
  const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
  const COLORS = ['#ff4f9a', '#2f9bff', '#53c92b', '#ffc928', '#ff9a1f', '#8b4fe0', '#18c7c0', '#ff5252'];
  const cache = new Map();

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  window.addEventListener('resize', resize);
  resize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => cache.clear());

  const reduced = () => document.documentElement.classList.contains('reduce');

  /* رسم الحرف مرة واحدة في لوحة صغيرة ثم إعادة استخدامها (أداء أفضل) */
  function sprite(ch, color, size) {
    const key = ch + color + size;
    let s = cache.get(key);
    if (s) return s;
    const px = Math.round(size * dpr), pad = Math.round(px * 0.45), cs = px + pad * 2;
    s = document.createElement('canvas'); s.width = s.height = cs;
    const g = s.getContext('2d');
    g.font = '800 ' + px + 'px "Baloo Bhaijaan 2","Cairo",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = px * 0.12; g.shadowOffsetY = px * 0.07;
    g.lineWidth = px * 0.2; g.strokeStyle = '#fff';
    g.strokeText(ch, cs / 2, cs / 2 + px * 0.04);
    g.shadowColor = 'transparent';
    g.fillStyle = color; g.fillText(ch, cs / 2, cs / 2 + px * 0.04);
    g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, pad, 0, pad + px);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)');
    gr.addColorStop(1, 'rgba(0,0,0,.18)');
    g.fillStyle = gr; g.fillRect(0, 0, cs, cs);
    s._w = cs / dpr;
    if (cache.size > 400) cache.clear();
    cache.set(key, s);
    return s;
  }

  function starPath(g, r, n, inner) {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const rr = i % 2 ? r * inner : r, a = (Math.PI * i) / n - Math.PI / 2;
      g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.closePath();
  }

  function add(p) { parts.push(p); }

  /* opts: count, power, colors, shards (لون شظايا البالون), noLetters */
  function burst(x, y, opts) {
    opts = opts || {};
    if (x == null) { x = W / 2; y = H / 2; }
    const red = reduced();
    const power = (opts.power || 1) * (Math.min(W, H) < 560 ? 0.8 : 1);
    const nL = red ? 12 : Math.round((opts.count || 64));
    const cols = opts.colors || COLORS;
    const sizes = [34, 44, 56, 70, 88];
    const spread = Math.max(W, H);

    if (!opts.noLetters) {
      for (let i = 0; i < nL; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = MA.rand(0.4, 1.15) * spread * power * (red ? 0.4 : 1);
        const size = sizes[Math.floor(Math.random() * sizes.length)];
        add({
          t: 'L', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - spread * 0.22 * power,
          rot: red ? 0 : MA.rand(-1, 1), vr: red ? 0 : MA.rand(-6, 6),
          life: 0, max: red ? 0.95 : MA.rand(1.7, 2.25), g: spread * 1.05, size,
          sp: sprite(LETTERS[Math.floor(Math.random() * LETTERS.length)], cols[i % cols.length], size)
        });
      }
    }
    if (opts.shards) {
      for (let i = 0; i < (red ? 6 : 18); i++) {
        const a = Math.random() * Math.PI * 2, sp = MA.rand(0.2, 0.7) * spread * power;
        add({
          t: 'S', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - spread * 0.1,
          rot: MA.rand(0, 6), vr: MA.rand(-10, 10), life: 0, max: MA.rand(0.9, 1.5), g: spread * 1.4,
          size: MA.rand(9, 22), color: opts.shards, pts: [MA.rand(.4, 1), MA.rand(.4, 1), MA.rand(.4, 1)]
        });
      }
    }
    const nStar = red ? 4 : (opts.stars != null ? opts.stars : 18);
    for (let i = 0; i < nStar; i++) {
      const a = Math.random() * Math.PI * 2, sp = MA.rand(0.3, 0.9) * spread * 0.8 * power;
      add({
        t: 'T', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - spread * 0.18,
        rot: MA.rand(-1, 1), vr: MA.rand(-5, 5), life: 0, max: MA.rand(1.5, 2.1), g: spread * 0.9, size: MA.rand(12, 26)
      });
    }
    if (!red) {
      const nSp = opts.sparks != null ? opts.sparks : 26;
      for (let i = 0; i < nSp; i++) {
        const a = Math.random() * Math.PI * 2, sp = MA.rand(0.1, 0.75) * spread * power;
        add({
          t: 'K', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: 0, vr: 0, life: 0, max: MA.rand(0.6, 1.4), g: 0,
          size: MA.rand(8, 20), tw: MA.rand(0, 6)
        });
      }
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }

  function loop(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.scale(dpr, dpr);
    const drag = Math.exp(-1.05 * dt);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      p.vx *= drag; p.vy = p.vy * drag + p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const k = p.life / p.max;
      const alpha = k > 0.62 ? 1 - (k - 0.62) / 0.38 : 1;
      const pop = Math.min(1, p.life / 0.14);
      const sc = (0.35 + 0.65 * pop) * (k > 0.7 ? 1 - (k - 0.7) * 0.5 : 1);
      c.save();
      c.globalAlpha = Math.max(0, alpha);
      c.translate(p.x, p.y); c.rotate(p.rot);
      if (p.t === 'L') {
        const w = p.sp._w * sc;
        c.drawImage(p.sp, -w / 2, -w / 2, w, w);
      } else if (p.t === 'T') {
        c.scale(sc, sc);
        starPath(c, p.size, 5, 0.46);
        const gr = c.createRadialGradient(-p.size * .3, -p.size * .3, 1, 0, 0, p.size);
        gr.addColorStop(0, '#fffbd0'); gr.addColorStop(1, '#ffb700');
        c.fillStyle = gr; c.fill(); c.lineWidth = 2; c.strokeStyle = '#ff9a1f'; c.stroke();
      } else if (p.t === 'K') {
        const tw = 0.6 + 0.4 * Math.sin(p.life * 18 + p.tw);
        c.scale(sc * tw, sc * tw);
        c.shadowColor = '#fff6a0'; c.shadowBlur = 12;
        starPath(c, p.size, 4, 0.22); c.fillStyle = '#fffbe0'; c.fill();
      } else if (p.t === 'S') {
        c.scale(sc, sc);
        c.beginPath();
        c.moveTo(-p.size * p.pts[0], -p.size * 0.5); c.quadraticCurveTo(p.size * p.pts[1], -p.size * .2, p.size * .6, p.size * p.pts[2]);
        c.lineTo(-p.size * .4, p.size * .4); c.closePath();
        c.fillStyle = p.color; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
      }
      c.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = 0; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); }
  }

  MA.fx = {
    burst,
    /* انفجار أكبر للوسام الجديد، على دفعات */
    celebrate() {
      burst(W * 0.5, H * 0.35, { count: 70, power: 1.15 });
      if (!reduced()) {
        setTimeout(() => burst(W * 0.2, H * 0.45, { count: 36, power: .9 }), 260);
        setTimeout(() => burst(W * 0.8, H * 0.45, { count: 36, power: .9 }), 460);
      }
    },
    clear() { parts.length = 0; },
    count: () => parts.length
  };
})();
