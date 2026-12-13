/* ============================================================
   التطبيق: التنقل، الواجهة الرئيسية، النوافذ، واجهة مشتركة للألعاب
   ============================================================ */
(function () {
  const $ = s => document.querySelector(s);
  const store = MA.store;
  const GAMES = [
    { id: 'balloons', name: 'فرقعة البالونات', desc: 'المس البالون الصحيح لتفرقعه وتطلق الحروف!', img: 'img/icon-balloons.webp', cls: 'c-balloons', btn: 'pink', icon: 'img/icon-balloons.webp' },
    { id: 'blocks',   name: 'مكعبات الكلمات',   desc: 'رتّب المكعبات الخشبية لتكوّن الكلمة.',        img: 'img/icon-blocks.webp',   cls: 'c-blocks',   btn: 'blue', icon: 'img/icon-blocks.webp' },
    { id: 'maker',    name: 'صانع الحروف والنقاط', desc: 'اختر القطعة المناسبة لإكمال الحرف أو الكلمة.', img: 'img/icon-maker.webp',  cls: 'c-maker',    btn: 'purple', icon: 'img/icon-maker.webp' }
  ];
  const state = { game: null, gameId: null, roundPoints: 0, roundStars: 0, newBadges: [], lastOpts: null, msgTimer: 0, resultOpen: false };

  /* ---------------- أدوات واجهة ---------------- */
  function toast(t, ms) {
    const el = $('#toast'); el.textContent = t; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), ms || 2200);
  }
  function openModal(id) { $(id).classList.add('open'); const b = $(id).querySelector('button,input'); if (b) setTimeout(() => b.focus({ preventScroll: true }), 50); }
  function closeModal(id) { $(id).classList.remove('open'); }
  function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  const gradeLabel = () => { const g = store.get().grade; return g ? 'الصف ' + MA.gradeName(g) : ''; };

  /* ---------------- تحديث العدادات ---------------- */
  function refreshStats(animate) {
    const s = store.get();
    $('#homePoints').textContent = s.points; $('#homeStars').textContent = s.stars;
    $('#gPoints').textContent = state.roundPoints; $('#gStars').textContent = state.roundStars;
    if (animate) { bump($('#gChipStars')); bump($('#gChipPoints')); }
    const box = $('#homeBadges');
    box.innerHTML = MA.BADGES.map(b => {
      const got = s.badges.indexOf(b.id) >= 0;
      return '<img src="' + b.img + '" alt="' + b.name + (got ? '' : ' (مغلق)') + '" title="' + b.name + ' — ' + b.need + ' نقطة" class="' + (got ? 'got' : 'locked') + '">';
    }).join('');
  }
  function refreshSoundButtons() {
    const on = store.get().sound;
    ['#btnSound', '#gSound'].forEach(id => { const b = $(id); b.textContent = on ? '🔊' : '🔇'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); });
  }
  function applyMotion() {
    const r = store.get().reduce;
    const eff = r === null ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : r;
    document.documentElement.classList.toggle('reduce', !!eff);
    const b = $('#btnMotion'); b.classList.toggle('off', !!eff); b.setAttribute('aria-pressed', !!eff);
    b.title = eff ? 'المؤثرات الحركية مقلَّلة' : 'تقليل الحركة';
  }

  /* ---------------- بناء الرئيسية ---------------- */
  function buildHome() {
    const g = $('#grades');
    g.innerHTML = MA.GRADES.map(x =>
      '<button class="grade-btn" role="radio" aria-checked="false" data-g="' + x.id + '"><small>الصف</small>' + x.name + '</button>').join('');
    g.addEventListener('click', e => {
      const b = e.target.closest('.grade-btn'); if (!b) return;
      setGrade(+b.dataset.g); MA.audio.play('place');
    });
    $('#games').innerHTML = GAMES.map(x =>
      '<button class="game-card card3d ' + x.cls + '" data-game="' + x.id + '" aria-label="' + x.name + '">' +
      '<span class="art"><img src="' + x.img + '" alt=""></span>' +
      '<span class="txt"><h3>' + x.name + '</h3><p>' + x.desc + '</p>' +
      '<span class="btn3d ' + (x.btn === 'blue' ? '' : x.btn) + ' go">▶ ابدأ اللعب</span>' +
      '<span class="lockhint">اختر صفك أولًا ☝</span></span></button>').join('');
    $('#games').addEventListener('click', e => {
      const c = e.target.closest('.game-card'); if (!c) return;
      launch(c.dataset.game);
    });
  }
  function setGrade(id) {
    store.set('grade', id);
    document.body.classList.toggle('no-grade', !id);
    document.querySelectorAll('.grade-btn').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.g === id)));
  }
  function nudgeGrade() {
    const g = $('#grades'); g.classList.remove('nudge'); void g.offsetWidth; g.classList.add('nudge');
    g.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('اختر صفك أولًا لتبدأ المغامرة ☝');
    MA.audio.play('wrong'); MA.audio.speak('اختر صفك أولًا');
    setTimeout(() => g.classList.remove('nudge'), 900);
  }

  /* ---------------- الانتقال بين الشاشات ---------------- */
  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }
  function launch(id) {
    MA.audio.unlock();
    if (!store.get().grade) { nudgeGrade(); return; }
    state.gameId = id;
    if (id === 'balloons') {
      const g = GAMES[0];
      $('#mStartImg').src = g.img;
      const grade = store.get().grade;
      $('#mStartP').textContent = grade === 1 ? 'للصف الأول نقترح وضع التدريب بدون وقت 🌱' : 'اختر طريقة اللعب:';
      openModal('#mStart');
      return;
    }
    begin(id, {});
  }
  function begin(id, opts) {
    state.lastOpts = opts; state.gameId = id;
    const meta = GAMES.find(x => x.id === id);
    state.game = MA.games[id];
    state.roundPoints = 0; state.roundStars = 0; state.newBadges = [];
    $('#gIcon').src = meta.icon; $('#gName').textContent = meta.name; $('#gGrade').textContent = gradeLabel();
    $('#stage').innerHTML = ''; $('#gProg').innerHTML = ''; $('#gPrompt').innerHTML = '';
    setTimer('hidden');
    show('game'); refreshStats();
    state.resultOpen = false;
    state.game.start(MA.ui, store.get().grade, opts);
  }
  function stopGame() {
    if (state.game && state.game.stop) state.game.stop();
    state.game = null; MA.audio.stopSpeech(); MA.fx.clear();
    $('#msg').classList.remove('show');
  }
  function goHome() {
    stopGame();
    ['#mResult', '#mStart', '#mCert', '#mReset'].forEach(closeModal);
    show('home'); refreshStats();
  }

  /* ---------------- الواجهة المشتركة التي تستخدمها الألعاب ---------------- */
  const ui = MA.ui = {
    get stage() { return $('#stage'); },
    get grade() { return store.get().grade; },
    get reduced() { return document.documentElement.classList.contains('reduce'); },
    setPrompt(html, speech, auto) {
      $('#gPrompt').innerHTML = html;
      $('#gSpeak').dataset.say = speech || '';
      if (auto && speech && ui.grade <= 2) MA.audio.speak(speech);
    },
    setProgress(total, done, now) {
      $('#gProg').innerHTML = Array.from({ length: total }, (_, i) => '<i class="' + (i < done ? 'done' : i === now ? 'now' : '') + '"></i>').join('');
    },
    setTimer: setTimer,
    say(text, bad) {
      const m = $('#msg'); clearTimeout(state.msgTimer);
      m.textContent = text; m.classList.toggle('bad', !!bad);
      m.classList.remove('show'); void m.offsetWidth; m.classList.add('show');
      state.msgTimer = setTimeout(() => m.classList.remove('show'), 1150);
    },
    wrong() { ui.say(MA.TRY_AGAIN, true); MA.audio.play('wrong'); },
    /* إجابة صحيحة: 10 نقاط + نجمة + انفجار الحروف. تُستدعى مرة واحدة لكل سؤال */
    award(x, y, opts) {
      const fresh = store.award(10);
      state.roundPoints += 10; state.roundStars += 1;
      refreshStats(true);
      MA.audio.play('correct'); setTimeout(() => MA.audio.play('star'), 260);
      ui.say(MA.pick(MA.PRAISE));
      const p = document.createElement('div'); p.className = 'plus'; p.textContent = '+10 ⭐';
      p.style.left = x + 'px'; p.style.top = (y - 20) + 'px'; document.body.appendChild(p);
      setTimeout(() => p.remove(), 1200);
      MA.fx.burst(x, y, opts);
      fresh.forEach((b, i) => setTimeout(() => badgePop(b), 900 + i * 3200));
      state.newBadges = state.newBadges.concat(fresh);
    },
    center(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
    /* نهاية الجولة */
    finish(r) {
      if (r.success) store.roundDone();
      const s = store.get();
      $('#mResT').textContent = r.title || 'أحسنت!';
      const n = r.starsShown != null ? r.starsShown : Math.min(3, Math.max(1, Math.ceil(state.roundStars / 2)));
      $('#mResStars').innerHTML = [1, 2, 3].map(i => '<span class="' + (i <= n ? '' : 'off') + '">⭐</span>').join('');
      $('#mResPts').textContent = state.roundPoints; $('#mResTotal').textContent = s.points;
      $('#mResMsg').textContent = r.msg || '';
      const nb = state.newBadges;
      $('#mResBadge').innerHTML = nb.map(b => '<div class="newbadge"><img src="' + b.img + '" alt=""><span>وسام جديد: ' + b.name + '</span></div>').join('');
      $('#mResCert').style.display = s.rounds > 0 ? '' : 'none';
      refreshStats();
      state.resultOpen = true;
      setTimeout(() => {
        if (!state.resultOpen) return;
        openModal('#mResult'); MA.audio.play('badge');
        MA.fx.burst(window.innerWidth / 2, window.innerHeight * 0.3, { count: 50 });
      }, r.delay || 500);
    }
  };

  function setTimer(mode, left, total) {
    const t = $('#gTimer'), ring = $('#gRing');
    t.style.display = mode === 'hidden' ? 'none' : '';
    t.classList.toggle('free', mode === 'free');
    t.classList.toggle('low', mode === 'timed' && left <= 10);
    if (mode === 'free') { $('#gTime').textContent = '🌱'; ring.style.strokeDashoffset = 0; }
    else if (mode === 'timed') {
      $('#gTime').textContent = Math.max(0, Math.ceil(left));
      ring.style.strokeDashoffset = String(157.08 * (1 - Math.max(0, left) / total));
    }
  }

  function badgePop(b) {
    const el = $('#badgePop');
    el.innerHTML = '<img src="' + b.img + '" alt=""><div><small>وسام جديد!</small>' + b.name + '</div>';
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    MA.audio.play('badge'); MA.fx.celebrate();
    setTimeout(() => el.classList.remove('show'), 3100);
  }

  /* ---------------- الشهادة ---------------- */
  function openCert() {
    const s = store.get();
    if (!s.rounds) { toast('أكمل جولة واحدة في أي لعبة لتحصل على شهادتك 🎓', 3200); MA.audio.play('wrong'); return; }
    $('#certName').value = s.name || '';
    $('#certName').classList.remove('req');
    openModal('#mCert');
    redrawCert();
  }
  function redrawCert() { MA.cert.draw($('#certCanvas'), certData()); }
  function certData() {
    const s = store.get(), b = store.currentBadge();
    return { name: $('#certName').value.trim(), grade: s.grade ? MA.gradeName(s.grade) : '—', points: s.points, badge: b };
  }
  function needName(cb) {
    const inp = $('#certName');
    if (!inp.value.trim()) {
      inp.classList.remove('req'); void inp.offsetWidth; inp.classList.add('req'); inp.focus();
      toast('اكتب اسمك أولًا لتظهر الشهادة باسمك ✍'); MA.audio.play('wrong'); return;
    }
    store.set('name', inp.value.trim()); $('#nameInput').value = inp.value.trim();
    cb();
  }

  /* ---------------- ربط الأحداث ---------------- */
  function init() {
    buildHome();
    $('#nameInput').value = store.get().name;
    $('#nameInput').addEventListener('input', e => store.set('name', e.target.value.trim()));
    setGrade(store.get().grade);
    refreshStats(); refreshSoundButtons(); applyMotion();

    document.addEventListener('pointerdown', () => MA.audio.unlock(), { once: true });
    const toggleSound = () => {
      store.set('sound', !store.get().sound); refreshSoundButtons();
      if (store.get().sound) MA.audio.play('place'); else MA.audio.stopSpeech();
    };
    $('#btnSound').onclick = toggleSound; $('#gSound').onclick = toggleSound;
    $('#btnMotion').onclick = () => {
      const cur = document.documentElement.classList.contains('reduce');
      store.set('reduce', !cur); applyMotion();
      toast(!cur ? 'تم تقليل المؤثرات الحركية' : 'تم تشغيل المؤثرات الحركية');
    };
    $('#gHome').onclick = goHome;
    $('#gSpeak').onclick = () => {
      const t = $('#gSpeak').dataset.say;
      if (!MA.audio.hasVoice()) { toast('لا يتوفر صوت عربي على هذا الجهاز 🔇'); return; }
      MA.audio.speak(t, true);
    };

    $('#mStartTimed').onclick = () => { closeModal('#mStart'); begin('balloons', { timed: true }); };
    $('#mStartFree').onclick = () => { closeModal('#mStart'); begin('balloons', { timed: false }); };
    $('#mStartCancel').onclick = () => closeModal('#mStart');

    $('#mResAgain').onclick = () => { closeModal('#mResult'); state.resultOpen = false; stopGame(); begin(state.gameId, state.lastOpts || {}); };
    $('#mResHome').onclick = goHome;
    $('#mResCert').onclick = () => { closeModal('#mResult'); state.resultOpen = false; openCert(); };

    $('#btnCert').onclick = openCert;
    $('#certName').addEventListener('input', redrawCert);
    $('#certClose').onclick = () => closeModal('#mCert');
    $('#certPng').onclick = () => needName(() => {
      redrawCert();
      const cv = $('#certCanvas');
      cv.toBlob(blob => {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = 'maghamarat-aldad-certificate.png'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast('تم حفظ الشهادة ✔');
      }, 'image/png');
    });
    $('#certPrint').onclick = () => needName(() => {
      redrawCert();
      $('#printImg').src = $('#certCanvas').toDataURL('image/png');
      setTimeout(() => window.print(), 120);
    });

    $('#btnReset').onclick = () => openModal('#mReset');
    $('#resetNo').onclick = () => closeModal('#mReset');
    $('#resetYes').onclick = () => {
      store.reset(); closeModal('#mReset'); $('#nameInput').value = ''; setGrade(0); refreshStats(); toast('بدأنا مغامرة جديدة! 🌟');
    };

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') ['#mStart', '#mReset', '#mCert'].forEach(closeModal);
    });
    document.querySelectorAll('.modal').forEach(m => m.addEventListener('pointerdown', e => {
      if (e.target === m && m.id !== 'mResult') closeModal('#' + m.id);
    }));
    window.addEventListener('pagehide', () => MA.audio.stopSpeech());
    if (document.fonts && document.fonts.load) {
      document.fonts.load('800 40px "Baloo Bhaijaan 2"', 'ابت'); document.fonts.load('700 20px Cairo', 'ابت');
    }
  }
  MA.games = MA.games || {};
  MA.app = { goHome, begin, openCert, state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
