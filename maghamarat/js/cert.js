/* ============================================================
   الشهادة الإلكترونية: رسم Canvas بمقاس A4 أفقي (1754×1240)
   يُستخدم نفسه للمعاينة وحفظ PNG والطباعة/PDF
   ============================================================ */
(function () {
  const W = 1754, H = 1240, FW = 1536, FH = 1024, sx = W / FW, sy = H / FH;
  let assets = null, token = 0;

  function loadScript(src) {
    return new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); });
  }
  function loadImg(src) {
    return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  }
  async function ensure() {
    if (assets) return assets;
    if (!MA.CERT_IMGS) await loadScript('js/cert-assets.js');
    const I = MA.CERT_IMGS || {};
    assets = {
      frame: await loadImg(I.frame || 'img/cert-frame.jpg'),
      b: {}
    };
    for (const b of MA.BADGES) assets.b[b.id] = await loadImg(I['badge-' + b.img.match(/badge-(\d+)/)[1]] || b.img);
    try { await Promise.all([document.fonts.load('800 60px "Baloo Bhaijaan 2"', 'شهادة'), document.fonts.load('700 30px Cairo', 'شهادة')]); } catch (e) { /* */ }
    return assets;
  }

  function fitSize(ctx, str, size, maxW) {
    ctx.font = ctx.font.replace(/\d+(\.\d+)?px/, size + 'px');
    const w = ctx.measureText(str).width;
    return w > maxW ? size * maxW / w : size;
  }
  /* نص مركزي مع حدود وتدرج */
  function txt(ctx, str, fx, fy, size, o) {
    o = o || {};
    const x = fx * sx, y = fy * sy; let px = size * sx;
    ctx.font = (o.weight || 800) + ' ' + px + 'px "' + (o.font || 'Baloo Bhaijaan 2') + '"';
    if (o.maxW) { px = fitSize(ctx, str, px, o.maxW * sx); ctx.font = (o.weight || 800) + ' ' + px + 'px "' + (o.font || 'Baloo Bhaijaan 2') + '"'; }
    ctx.direction = 'rtl'; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.save();
    if (o.shadow) { ctx.shadowColor = 'rgba(39,48,107,.28)'; ctx.shadowBlur = px * .08; ctx.shadowOffsetY = px * .05; }
    if (o.stroke) { ctx.lineWidth = px * (o.sw || .12); ctx.strokeStyle = o.stroke; ctx.strokeText(str, x, y); }
    ctx.shadowColor = 'transparent';
    let fill = o.fill || '#27306b';
    if (Array.isArray(fill)) {
      const g = ctx.createLinearGradient(0, y - px * .6, 0, y + px * .6);
      fill.forEach((c, i) => g.addColorStop(i / (fill.length - 1), c)); fill = g;
    }
    ctx.fillStyle = fill; ctx.fillText(str, x, y);
    ctx.restore();
    return px;
  }
  function wrap(ctx, str, maxW, size, font, weight) {
    ctx.font = weight + ' ' + size * sx + 'px "' + font + '"';
    const words = str.split(' '), lines = []; let cur = '';
    words.forEach(w => {
      const t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width > maxW * sx && cur) { lines.push(cur); cur = w; } else cur = t;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  async function draw(canvas, d) {
    const my = ++token;
    const A = await ensure();
    if (my !== token) return;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    if (A.frame) ctx.drawImage(A.frame, 0, 0, W, H);
    const cx = 745;

    txt(ctx, 'شَهَادَةُ شُكْرٍ وَإِنْجَازٍ', cx, 268, 82, { font: 'Cairo', weight: 900, fill: ['#ff9a1f', '#ff3d81'], stroke: '#fff', sw: .14, shadow: true, maxW: 760 });
    txt(ctx, 'مَغَامَرَاتُ الضَّادِ', cx, 352, 58, { font: 'Cairo', weight: 900, fill: ['#2f9bff', '#7a3fd6'], stroke: '#fff', sw: .14, shadow: true, maxW: 600 });
    txt(ctx, 'تُمنح هذه الشهادة إلى:', cx, 418, 33, { weight: 700, font: 'Cairo', fill: '#4a5390' });

    const name = (d.name || '').trim();
    if (name) txt(ctx, name, cx, 490, 74, { fill: ['#e91e8c', '#8b2fd0'], stroke: '#fff', sw: .13, shadow: true, maxW: 700 });
    else txt(ctx, '— اسم المشارك —', cx, 490, 54, { fill: '#b9bfe0', maxW: 700 });
    // خط ذهبي تحت الاسم
    ctx.save();
    const gx0 = (cx - 330) * sx, gx1 = (cx + 330) * sx, gy = 538 * sy;
    const g = ctx.createLinearGradient(gx0, 0, gx1, 0);
    g.addColorStop(0, 'rgba(255,201,40,0)'); g.addColorStop(.2, '#ffc928'); g.addColorStop(.8, '#ffc928'); g.addColorStop(1, 'rgba(255,201,40,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 7 * sx; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(gx0, gy); ctx.lineTo(gx1, gy); ctx.stroke();
    ctx.restore();

    const para = 'تقديرًا للمشاركة المتميزة في الألعاب اللغوية التفاعلية بمناسبة اليوم العالمي للغة العربية.';
    const lines = wrap(ctx, para, 790, 30, 'Cairo', 700);
    lines.forEach((l, i) => txt(ctx, l, cx, 582 + i * 42, 30, { weight: 700, font: 'Cairo', fill: '#27306b' }));

    txt(ctx, 'الصف: ' + d.grade + '     •     النقاط: ' + d.points, cx, 676, 36, { fill: '#27306b', maxW: 760 });
    let yDate = 768;
    if (d.badge) {
      const t = 'الوسام: ' + d.badge.name, yb = 738;
      const px = txt(ctx, t, cx + 34, yb, 38, { fill: '#c96a00', maxW: 520 });
      const img = A.b[d.badge.id];
      if (img) {
        ctx.font = '800 ' + px + 'px "Baloo Bhaijaan 2"';
        const tw = ctx.measureText(t).width, bh = 74 * sy, bw = bh * img.width / img.height;
        ctx.drawImage(img, (cx + 34) * sx - tw / 2 - bw - 14, yb * sy - bh / 2, bw, bh);
      }
      yDate = 800;
    }
    txt(ctx, MA.OCCASION_DATE, cx, yDate, 32, { weight: 700, font: 'Cairo', fill: '#7a3fd6' });
  }

  MA.cert = { draw, W, H };
})();
