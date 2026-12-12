/* ============================================================
   اللعبة الثالثة: صانع الحروف والنقاط
   ============================================================ */
(function () {
  MA.games = MA.games || {};
  const ROUND = 5;
  const DOT_WORDS = ['لا نقاط عليه', 'نقطة واحدة', 'نقطتان', 'ثلاث نقاط'];
  let S = null, ui = null, box, wbox, piecesEl, nextBtn, capEl;
  const onlyAr = t => t.replace(/[^؀-ۿ\s]/g, '').replace(/\s+/g, ' ').trim();

  function start(_ui, grade) {
    ui = _ui;
    const bank = grade === 1 ? MA.MAKER_G1 : MA.MAKER[grade];
    S = { grade, qs: MA.sample(bank, ROUND), i: -1, solved: 0, mistakes: 0, tries: 0, busy: false, over: false, timer: 0 };
    ui.stage.innerHTML = '<div class="maker" id="mk">' +
      (grade === 1 ? '<div class="bigLetter" id="bigL"></div><div class="hintbox" id="cap" style="min-height:2.4em"></div>'
                   : '<div class="wordbox" id="wbox"></div>') +
      '<div class="pieces" id="pieces"></div>' +
      '<div class="ctrl"><button class="btn3d green lg pulse" id="mkNext" type="button" style="visibility:hidden">التالي ◀</button></div></div>';
    box = document.getElementById('mk'); wbox = document.getElementById('wbox'); piecesEl = document.getElementById('pieces');
    nextBtn = document.getElementById('mkNext'); capEl = document.getElementById('cap');
    nextBtn.onclick = next;
    piecesEl.addEventListener('click', onPiece);
    next();
  }

  function stop() { if (!S) return; clearTimeout(S.timer); S.over = true; S = null; }

  function next() {
    if (!S || S.over) return;
    clearTimeout(S.timer);
    S.i++;
    if (S.i >= ROUND) { finish(); return; }
    S.busy = false; S.tries = 0;
    nextBtn.style.visibility = 'hidden';
    const q = S.qs[S.i]; S.q = q;
    let opts, html, say;
    if (S.grade === 1) {
      opts = MA.shuffle([0, 1, 2, 3]);
      const L = document.getElementById('bigL'); L.innerHTML = '<span>' + q.l + '</span>';
      capEl.textContent = '💡 عُدّ النقاط على الحرف، وإن لم تجد نقاطًا فاختر 0';
      html = 'كم عدد النقاط على الحرف <span class="bigL">' + q.l + '</span>؟';
      say = 'كم عدد النقاط على حرف ' + MA.LETTER_NAMES[q.l];
      S.answer = q.n;
    } else {
      opts = MA.shuffle([q.r].concat(q.d));
      const before = q.b ? q.b + '‍' : '', after = q.a ? '‍' + q.a : '';
      wbox.className = 'wordbox';
      wbox.innerHTML = '<span>' + before + '</span><span class="gap" id="gap"></span><span>' + after + '</span>';
      html = 'أكمل الكلمة بالحرف المناسب<span class="hint">💡 تلميح: ' + q.h + '</span>';
      say = 'أكمل الكلمة الناقصة بالحرف المناسب. التلميح: ' + onlyAr(q.h);
      S.answer = q.r;
    }
    piecesEl.innerHTML = opts.map((o, k) => {
      if (S.grade === 1) {
        const dots = o === 0 ? '<i class="none"></i>' : Array.from({ length: o }, () => '<i></i>').join('');
        return '<button type="button" class="piece p' + k + '" data-v="' + o + '" aria-label="' + (o === 0 ? 'لا نقاط' : DOT_WORDS[o]) + '"><span class="dots">' + dots + '</span><span class="num">' + o + '</span></button>';
      }
      return '<button type="button" class="piece p' + k + '" data-v="' + o + '" aria-label="حرف ' + o + '"><span>' + o + '</span></button>';
    }).join('');
    ui.setProgress(ROUND, S.solved, S.i);
    ui.setPrompt(html, say, true);
    if (!ui.reduced) {
      [...piecesEl.children].forEach((p, i) => p.animate([{ transform: 'scale(.2) translateY(30px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 400, delay: i * 70, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'backwards' }));
    }
  }

  function onPiece(e) {
    const p = e.target.closest('.piece'); if (!p || !S || S.busy || S.over) return;
    MA.audio.play('clack');
    const ok = String(p.dataset.v) === String(S.answer);
    if (ok) success(p);
    else {
      S.mistakes++; S.tries++;
      p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake');
      ui.wrong();
      if (S.tries >= 2) { const c = [...piecesEl.children].find(x => String(x.dataset.v) === String(S.answer)); if (c) c.classList.add('hint'); }
    }
  }

  function success(piece) {
    S.busy = true; S.solved++;
    piecesEl.querySelectorAll('.hint').forEach(x => x.classList.remove('hint'));
    const done = () => {
      if (!S) return;
      let x, y;
      if (S.grade === 1) {
        const L = document.getElementById('bigL');
        capEl.innerHTML = 'الحرف <b style="color:var(--purple-d)">' + S.q.l + '</b> عليه ' + DOT_WORDS[S.q.n] + ' ✔';
        [x, y] = ui.center(L);
        L.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12) rotate(-3deg)' }, { transform: 'scale(1)' }], { duration: 500 });
      } else {
        wbox.classList.add('complete');
        wbox.innerHTML = '<span class="full">' + S.q.f + '</span>';
        [x, y] = ui.center(wbox);
      }
      MA.audio.play('place');
      ui.award(x, y, { count: 70 });
      ui.setProgress(ROUND, S.solved, -1);
      nextBtn.textContent = S.i + 1 >= ROUND ? '🏁 النهاية' : 'التالي ◀'; nextBtn.style.visibility = 'visible';
      S.busy = true;
      S.timer = setTimeout(() => { if (S && !S.over) next(); }, 2700);
    };
    if (S.grade === 1) {
      piece.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: ui.reduced ? 1 : 350 });
      setTimeout(done, ui.reduced ? 0 : 260);
    } else {
      const gap = document.getElementById('gap');
      const pr = piece.getBoundingClientRect(), gr = gap.getBoundingClientRect();
      const dx = gr.left + gr.width / 2 - (pr.left + pr.width / 2), dy = gr.top + gr.height / 2 - (pr.top + pr.height / 2), sc = Math.max(0.3, gr.width / pr.width);
      piece.style.zIndex = 60; piece.style.position = 'relative';
      const a = piece.animate([{ transform: 'none' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')' }],
        { duration: ui.reduced ? 1 : 460, easing: 'cubic-bezier(.3,1.25,.5,1)', fill: 'forwards' });
      a.onfinish = () => { piece.classList.add('used'); gap.classList.add('filled'); done(); };
    }
  }

  function finish() {
    S.over = true;
    const m = S.mistakes, stars = m === 0 ? 3 : m <= 3 ? 2 : 1;
    ui.finish({ success: true, title: 'أحسنت! أكملت المغامرة', starsShown: stars, delay: 200,
      msg: 'أكملت ' + ROUND + ' أسئلة بنجاح.' + (m === 0 ? ' بلا أي خطأ! 🌟' : '') });
  }

  MA.games.maker = { start, stop, _answer: () => (S ? S.answer : null) };
})();
