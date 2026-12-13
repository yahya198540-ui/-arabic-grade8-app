/* ============================================================
   اللعبة الأولى: فرقعة البالونات
   ============================================================ */
(function () {
  MA.games = MA.games || {};
  const DURATION = 60;
  const SHARD = { red: '#ff3b3b', yellow: '#ffc928', blue: '#2f8bff', green: '#4cc12b', purple: '#9a4cf0', heart: '#ff3d8d', star: '#ffc928', cloud: '#5bb8ff', flower: '#ff8a1f', square: '#a65cf5' };
  const WORD_STYLES = ['cloud', 'heart', 'square', 'flower'];
  let S = null, ui = null;

  function buildQuestions(grade) {
    let qs;
    if (grade === 1) {
      const L = MA.BAL_G1;
      qs = L.letters.map(l => ({
        kind: 'letter', a: l,
        opts: MA.shuffle([l].concat(MA.shuffle(L.similar[l]).slice(0, 3))),
        html: 'المس البالون الذي عليه الحرف <span class="bigL">' + l + '</span>',
        say: 'المس البالون الذي عليه حرف ' + MA.LETTER_NAMES[l]
      }));
    } else if (grade === 2) {
      qs = MA.BAL_G2.map(x => ({
        kind: 'letter', a: x.a, opts: MA.shuffle([x.a].concat(x.d)),
        html: 'ما الحرف الأول في كلمة <span class="bigW">' + x.w + '</span>؟',
        say: 'ما الحرف الأول في كلمة ' + x.w
      }));
    } else {
      const bank = grade === 3 ? MA.BAL_G3 : MA.BAL_G4;
      qs = bank.map(x => ({
        kind: 'word', a: x.a, opts: MA.shuffle([x.a].concat(x.d)),
        html: x.q, say: x.q.replace(/[«»]/g, '')
      }));
    }
    return MA.shuffle(qs);   // ترتيب عشوائي ولا تكرار داخل الجولة
  }

  function start(_ui, grade, opts) {
    ui = _ui;
    const timed = !!opts.timed;
    ui.stage.innerHTML = '<div class="arena" id="arena"></div>';
    S = {
      grade, timed, qs: buildQuestions(grade), i: -1, correct: 0, wrong: 0, tries: 0, locked: false, over: false,
      arena: document.getElementById('arena'), bs: [], raf: 0, last: 0, t0: 0, left: DURATION, lastTick: -1, time: 0
    };
    ui.setTimer(timed ? 'timed' : 'free', DURATION, DURATION);
    S.arena.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', onResize);
    S.t0 = performance.now(); S.last = S.t0;
    S.raf = requestAnimationFrame(loop);
    next();
  }

  function stop() {
    if (!S) return;
    S.over = true; cancelAnimationFrame(S.raf);
    window.removeEventListener('resize', onResize);
    S = null;
  }

  function onResize() { if (S) { measure(); S.bs.forEach(sizeBalloon); } }

  function measure() {
    const r = S.arena.getBoundingClientRect();
    S.W = r.width; S.H = r.height;
    S.cols = S.W < 560 ? 2 : 4;
    const bwMax = S.W / (S.cols + (S.cols === 2 ? 0.55 : 0.2));
    S.bh = Math.max(110, Math.min(S.H * (S.cols === 2 ? 0.46 : 0.62), 290, bwMax / 0.62, (S.W / S.cols) * 0.9 / 0.8));
  }

  function sizeBalloon(b) {
    b.h = S.bh; b.w = b.h * b.st.ar;
    b.el.style.width = b.w + 'px'; b.el.style.height = b.h + 'px';
    const L = b.el.querySelector('.lab');
    const len = [...b.text].length;
    const fs = b.kind === 'letter' ? b.w * 0.6 : Math.min(b.w * 0.4, 1.5 * b.w / Math.max(len, 3));
    L.style.fontSize = fs + 'px';
  }

  function next() {
    S.i++;
    if (S.i >= S.qs.length) { endRound('all'); return; }
    S.locked = false; S.tries = 0;
    const q = S.qs[S.i];
    ui.setProgress(S.qs.length, S.i, S.i);
    ui.setPrompt(q.html, q.say, true);
    // إزالة بالونات السؤال السابق
    S.bs.forEach(b => b.el.remove()); S.bs = [];
    measure();

    // أنماط البالونات
    let styles;
    if (q.kind === 'word') styles = MA.shuffle(WORD_STYLES);
    else styles = MA.sample(MA.BALLOON_STYLES.filter(s => s.img !== 'square' && s.img !== 'cloud'), 4);
    const cols = S.cols, per = 4 / cols;
    // مراحل الحركة: صعود من 0 (أسفل) إلى 1 (أعلى)
    const phasesByCol = cols === 4
      ? MA.shuffle([0.12, 0.3, 0.5, 0.68])
      : [[0.14, 0.64], [0.38, 0.86]];
    const order = MA.shuffle([0, 1, 2, 3]);
    q.opts.forEach((txt, k) => {
      const st = MA.BALLOON_STYLES.find(s => s.img === (styles[k] && (styles[k].img || styles[k])));
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'balloon enter';
      el.setAttribute('aria-label', txt);
      el.style.setProperty('--deep', st.deep);
      el.innerHTML = '<img class="bi" alt="" draggable="false" src="img/balloon-' + st.img + '.webp"><span class="lab"></span>';
      el.querySelector('.lab').textContent = txt;
      el.style.animationDelay = (k * 60) + 'ms';
      S.arena.appendChild(el);
      const slot = order[k];
      const col = cols === 4 ? slot : slot % 2;
      const phase = cols === 4 ? phasesByCol[slot] : phasesByCol[col][Math.floor(slot / 2)];
      const b = { el, st, text: txt, kind: q.kind, ok: txt === q.a, col, p: phase, sw: MA.rand(0, 6.28), cyc: cycleSecs() * MA.rand(0.92, 1.08) };
      sizeBalloon(b); S.bs.push(b); place(b, 0);
    });
  }

  function cycleSecs() {
    const base = { 1: 21, 2: 18, 3: 15, 4: 14 }[S.grade] || 16;
    return S.timed ? base * 0.9 : base * 1.25;
  }

  function place(b, t) {
    const colW = S.W / S.cols;
    const amp = ui.reduced ? 0 : Math.min(16, colW * 0.1);
    const cx = colW * (b.col + 0.5) + Math.sin(t * 0.9 + b.sw) * amp;
    let p = b.p;
    if (ui.reduced) p = Math.min(0.72, Math.max(0.14, p));
    const y = S.H - p * (S.H + b.h * 0.9);
    const rot = ui.reduced ? 0 : Math.sin(t * 1.3 + b.sw) * 3;
    b.el.style.transform = 'translate3d(' + (cx - b.w / 2).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
  }

  function loop(now) {
    if (!S || S.over) return;
    const dt = Math.min((now - S.last) / 1000, 0.05); S.last = now; S.time += dt;
    if (!ui.reduced) {
      S.bs.forEach(b => {
        b.p += dt / b.cyc;
        if (b.p > 1) b.p -= 1;
      });
    }
    S.bs.forEach(b => place(b, S.time));
    if (S.timed) {
      S.left = DURATION - (now - S.t0) / 1000;
      ui.setTimer('timed', S.left, DURATION);
      const sec = Math.ceil(S.left);
      if (S.left <= 5 && S.left > 0 && sec !== S.lastTick) { S.lastTick = sec; MA.audio.play('tick'); }
      if (S.left <= 0) { endRound('time'); return; }
    }
    S.raf = requestAnimationFrame(loop);
  }

  function onPointer(e) {
    if (!S || S.locked || S.over) return;
    const el = e.target.closest('.balloon'); if (!el) return;
    const b = S.bs.find(x => x.el === el); if (!b) return;
    e.preventDefault();
    if (b.ok) correct(b); else mistake(b);
  }

  function mistake(b) {
    S.wrong++; S.tries++;
    b.el.classList.remove('shake'); void b.el.offsetWidth; b.el.classList.add('shake');
    ui.wrong();
    if (S.tries >= 2) { const c = S.bs.find(x => x.ok); if (c) c.el.classList.add('hint'); }
  }

  function correct(b) {
    S.locked = true; S.correct++;
    const [x, y] = ui.center(b.el.querySelector('.bi'));
    b.el.classList.add('popped');
    MA.audio.play('pop');
    S.bs.forEach(o => { if (o !== b) o.el.classList.add('gone'); });
    ui.award(x, y, { shards: SHARD[b.st.img], count: 64 });
    ui.setProgress(S.qs.length, S.i + 1, -1);
    setTimeout(() => { if (S && !S.over) next(); }, 520);
  }

  function endRound(why) {
    if (!S || S.over) return;
    S.over = true; cancelAnimationFrame(S.raf);
    const c = S.correct, success = c >= 3;
    const stars = c >= 9 ? 3 : c >= 5 ? 2 : c >= 1 ? 1 : 0;
    const title = why === 'time' ? 'انتهى الوقت!' : (success ? 'أكملت المغامرة!' : 'جولة جميلة!');
    ui.finish({
      success, title, starsShown: stars, delay: why === 'time' ? 300 : 900,
      msg: success ? 'فرقعت ' + c + ' بالونات صحيحة. ' + (c >= 9 ? 'أنت بطل!' : 'واصل المغامرة!')
                   : 'اجمع 3 إجابات صحيحة على الأقل لتحصل على شهادتك. جرّب مرة أخرى!'
    });
    window.removeEventListener('resize', onResize);
    const keep = S; S = null; keep.bs.forEach(b => b.el.classList.add('gone'));
  }

  MA.games.balloons = { start, stop, _answer: () => (S && S.qs[S.i] ? S.qs[S.i].a : null) };
})();
