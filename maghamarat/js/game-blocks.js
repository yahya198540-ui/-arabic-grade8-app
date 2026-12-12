/* ============================================================
   اللعبة الثانية: مكعبات الكلمات
   ============================================================ */
(function () {
  MA.games = MA.games || {};
  const ROUND = 5;
  let S = null, ui = null, blk, slotsEl, trayEl, btnCheck, btnReset, hintEl;

  function start(_ui, grade) {
    ui = _ui;
    const bank = MA.BLOCKS[grade];
    S = { grade, words: MA.sample(bank, ROUND), i: -1, solved: 0, mistakes: 0, over: false, busy: false, mode: 'check', timer: 0, resize: null };
    ui.stage.innerHTML =
      '<div class="blocks" id="blk">' +
      '<div class="hintbox" id="hintBox"></div>' +
      '<div class="slots" id="slots" aria-label="خانات الإجابة"></div>' +
      '<div class="tray" id="tray" aria-label="المكعبات"></div>' +
      '<div class="ctrl"><button class="btn3d orange" id="bReset" type="button">↺ إعادة الترتيب</button>' +
      '<button class="btn3d green lg" id="bCheck" type="button">✔ تحقق</button></div></div>';
    blk = document.getElementById('blk'); slotsEl = document.getElementById('slots'); trayEl = document.getElementById('tray');
    btnCheck = document.getElementById('bCheck'); btnReset = document.getElementById('bReset'); hintEl = document.getElementById('hintBox');
    blk.addEventListener('click', onTile);
    btnCheck.onclick = onCheck; btnReset.onclick = onReset;
    S.resize = () => sizeTiles(); window.addEventListener('resize', S.resize);
    next();
  }

  function stop() {
    if (!S) return;
    clearTimeout(S.timer); window.removeEventListener('resize', S.resize); S.over = true; S = null;
  }

  function sizeTiles() {
    if (!S || !S.cur) return;
    const n = S.cur.letters.length;
    const W = blk.clientWidth, H = blk.clientHeight;
    let ts = Math.floor((W - 56) / Math.min(n, 7)) - 12;
    ts = Math.min(ts, Math.floor(H * 0.2));
    ts = Math.max(42, Math.min(98, ts));
    blk.style.setProperty('--ts', ts + 'px');
  }

  function next() {
    if (!S || S.over) return;
    clearTimeout(S.timer);
    S.i++;
    if (S.i >= ROUND) { finish(); return; }
    const [word, hint, emo] = S.words[S.i];
    const letters = Array.from(word);
    // استخراج الحروف برمجيًّا ثم خلطها مع الحفاظ على المكرر
    let order = letters.map((_, k) => k);
    const distinct = new Set(letters).size > 1;
    for (let tries = 0; tries < 30; tries++) {
      order = MA.shuffle(order);
      if (!distinct || order.map(k => letters[k]).join('') !== word) break;
    }
    S.cur = { word, hint, emo, letters, order };
    S.busy = false; S.mode = 'check';
    btnCheck.textContent = '✔ تحقق'; btnCheck.classList.remove('pulse');
    slotsEl.className = 'slots'; slotsEl.innerHTML = '';
    trayEl.innerHTML = '';
    sizeTiles();
    letters.forEach(() => { const s = document.createElement('div'); s.className = 'slot'; slotsEl.appendChild(s); });
    order.forEach((k, pos) => {
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'tile c' + (k % 6); t.dataset.ch = letters[k]; t.dataset.ord = pos; t.setAttribute('aria-label', 'حرف ' + letters[k]);
      t.innerHTML = '<span>' + letters[k] + '</span>';
      trayEl.appendChild(t);
    });
    hintEl.innerHTML = '<span style="font-size:1.5em;vertical-align:-.1em">' + emo + '</span> تلميح: ' + hint;
    ui.setProgress(ROUND, S.solved, S.i);
    ui.setPrompt('رتّب المكعبات لتكوّن الكلمة', 'رتب المكعبات لتكوّن الكلمة. التلميح: ' + hint, true);
    if (!ui.reduced) {
      [...trayEl.children].forEach((t, i) => t.animate([{ transform: 'translateY(-40px) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: i * 55, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' }));
    }
  }

  /* حركة سلسة: نسجّل أماكن المكعبات قبل التغيير وبعده ثم نحرّكها */
  function flip(mutate) {
    const tiles = [...blk.querySelectorAll('.tile')];
    const first = new Map(tiles.map(t => [t, t.getBoundingClientRect()]));
    mutate();
    if (ui.reduced) return;
    tiles.forEach(t => {
      const f = first.get(t), l = t.getBoundingClientRect();
      const dx = f.left - l.left, dy = f.top - l.top;
      if (Math.abs(dx) + Math.abs(dy) < 1) return;
      t.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.08)' }, { transform: 'translate(0,0) scale(1)' }],
        { duration: 360, easing: 'cubic-bezier(.25,1.25,.4,1)' });
    });
  }

  function onTile(e) {
    const t = e.target.closest('.tile'); if (!t || !S || S.busy) return;
    if (t.parentElement === trayEl) {
      const slot = [...slotsEl.children].find(s => !s.firstElementChild);
      if (!slot) return;
      MA.audio.play('clack');
      flip(() => slot.appendChild(t));
      setTimeout(() => MA.audio.play('place'), 200);
      const full = ![...slotsEl.children].some(s => !s.firstElementChild);
      btnCheck.classList.toggle('pulse', full);
    } else {
      MA.audio.play('clack');
      flip(() => returnToTray(t));
      btnCheck.classList.remove('pulse');
    }
  }

  function returnToTray(t) {
    const ord = +t.dataset.ord;
    const before = [...trayEl.children].find(x => +x.dataset.ord > ord);
    trayEl.insertBefore(t, before || null);
  }

  function onReset() {
    if (!S || S.busy) return;
    MA.audio.play('clack');
    flip(() => {
      [...slotsEl.querySelectorAll('.tile')].forEach(t => trayEl.appendChild(t));
      // إعادة خلط ترتيب المكعبات في الصينية
      const tiles = MA.shuffle([...trayEl.children]);
      tiles.forEach((t, k) => { t.dataset.ord = k; trayEl.appendChild(t); });
    });
    btnCheck.classList.remove('pulse');
  }

  function onCheck() {
    if (!S) return;
    if (S.mode === 'next') { next(); return; }
    if (S.busy) return;
    const slots = [...slotsEl.children];
    if (slots.some(s => !s.firstElementChild)) { ui.say('ضع كل الحروف أولًا', true); MA.audio.play('wrong'); return; }
    const w = slots.map(s => s.firstElementChild.dataset.ch).join('');
    if (w === S.cur.word) success();
    else {
      S.mistakes++;
      slotsEl.classList.remove('wrong'); void slotsEl.offsetWidth; slotsEl.classList.add('wrong');
      ui.wrong();
    }
  }

  function success() {
    S.busy = true; S.solved++;
    btnCheck.classList.remove('pulse');
    slotsEl.classList.add('ok');
    MA.audio.play('place');
    const tiles = [...slotsEl.querySelectorAll('.tile')];
    tiles.forEach((t, i) => t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(' + (i % 2 ? 8 : -8) + 'deg)' }, { transform: 'scale(0)' }],
      { duration: 420, delay: i * 40, fill: 'forwards', easing: 'ease-in' }));
    setTimeout(() => {
      if (!S) return;
      slotsEl.className = 'slots'; slotsEl.style.background = 'transparent'; slotsEl.style.border = '0'; slotsEl.style.boxShadow = 'none';
      slotsEl.innerHTML = '<div class="wordfinal" aria-label="' + S.cur.word + '">' + S.cur.word + '</div>';
      const [x, y] = ui.center(slotsEl.firstElementChild);
      ui.award(x, y, { count: 70 });
      ui.setProgress(ROUND, S.solved, -1);
      S.mode = 'next'; S.busy = false;
      btnCheck.textContent = (S.i + 1 >= ROUND ? '🏁 النهاية' : 'التالي ◀');
      btnCheck.classList.add('pulse');
      S.timer = setTimeout(() => { if (S && S.mode === 'next') next(); }, 2600);
      slotsEl.style.background = ''; slotsEl.style.border = ''; slotsEl.style.boxShadow = '';
      slotsEl.classList.add('done-final');
    }, 360 + tiles.length * 40);
  }

  function finish() {
    S.over = true;
    const m = S.mistakes, stars = m === 0 ? 3 : m <= 3 ? 2 : 1;
    ui.finish({ success: true, title: 'أحسنت! أكملت المكعبات', starsShown: stars, delay: 200,
      msg: 'رتّبت ' + ROUND + ' كلمات بنجاح.' + (m === 0 ? ' بلا أي خطأ! 🌟' : '') });
  }

  MA.games.blocks = { start, stop, _word: () => (S && S.cur ? S.cur.word : null) };
})();
