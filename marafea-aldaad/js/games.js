/* ألعاب مرفأ التحديات: العجلة، صائد الجذور، الستون ثانية، اكتشف الخطأ، الذاكرة، صندوق الكنوز */
(function (MD) {
  'use strict';
  var h = MD.ui.h, clear = MD.ui.clear, shuffle = MD.ui.shuffle, Store = MD.Store, Core = MD.Core, Round = MD.Round;
  var G = MD.games = {};
  var BACK = '#/port/challenges';
  var timers = [];
  MD.cleanups = MD.cleanups || [];
  MD.onLeave = function (fn) { MD.cleanups.push(fn); };
  MD.runCleanups = function () { MD.cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); };

  /* واجهة بدء مشتركة */
  G.shell = function (box, o) {
    clear(box);
    var card = h('section', { class: 'card shell pop' },
      h('h2', { text: o.title }), h('p', { class: 'lead', text: o.intro }),
      o.extra || null,
      o.levels ? MD.ui.levelPicker(null, o.levelNote) : null,
      h('div', { class: 'btn-row' }, h('button', { class: 'btn', type: 'button', text: o.startLabel || 'ابدأ', onclick: o.start }), h('a', { class: 'btn ghost', href: o.back || BACK, text: 'عودة' })));
    box.appendChild(card); return card;
  };
  function lvl() { return Store.get().level; }
  function portSealInfo(id) { return MD.PORTS.filter(function (p) { return p.id === id; })[0]; }

  /* ===================== 1) عجلة الضاد ===================== */
  G.wheel = function (box) {
    G.shell(box, {
      title: 'عجلة الضاد', intro: 'أدِر العجلة؛ يتوقف المؤشر عند مجال لغوي، ثم يظهر سؤال منه. الجولة عشر دورات، وتحتاج إلى 80% إجابات صحيحة لتنال ختم المرفأ.',
      levels: true, levelNote: 'يتغير محتوى الأسئلة بتغير المستوى.', start: function () { play(box); }
    });
    function play(box) {
      clear(box);
      var N = 10, spins = 0, correct = 0, wrong = 0, earned = 0, mistakes = [], used = {}, rot = 0, busy = false, wait = false;
      var cats = MD.wheelCats;
      var rotor = h('div', { class: 'wheel-rotor' });
      rotor.innerHTML = wheelSVG(cats);
      var spinBtn = h('button', { class: 'btn big', type: 'button', text: 'أدر العجلة' });
      var info = h('div', { class: 'wheel-info' });
      var qbox = h('div', { class: 'wheel-q' });
      var finishBtn = h('button', { class: 'btn ghost', type: 'button', text: 'إنهاء الجولة', onclick: finish });
      box.appendChild(h('div', { class: 'card wheel-card pop' },
        h('div', { class: 'wheel-wrap' }, h('div', { class: 'pointer', 'aria-hidden': 'true' }), rotor),
        info, h('div', { class: 'btn-row center' }, spinBtn, finishBtn),
        MD.ui.levelPicker(null)));
      box.appendChild(qbox);
      function head() { info.textContent = 'الدورة ' + Math.min(spins + 1, N) + ' من ' + N + ' — صحيحة: ' + correct; }
      head();
      spinBtn.onclick = function () {
        if (busy || wait || spins >= N) return; busy = true; spinBtn.disabled = true; clear(qbox);
        var t = Math.floor(Math.random() * 6), jitter = (Math.random() - 0.5) * 36;
        var base = rot - (((rot % 360) + 360) % 360);
        var target = base + 360 * (4 + Math.floor(Math.random() * 2)) + ((360 - (t * 60 + 30) + jitter) % 360 + 360) % 360;
        if (target <= rot) target += 360;
        rot = target;
        var dur = MD.reduceMotion ? 50 : 4600;
        rotor.style.transition = 'transform ' + dur + 'ms cubic-bezier(.12,.72,.14,1)';
        rotor.style.transform = 'rotate(' + rot + 'deg)';
        if (MD.Sound.on() && !MD.reduceMotion) { var tt = 0, gap = 90; while (tt < dur - 300) { (function (d) { timers.push(setTimeout(function () { MD.Sound.play('tick'); }, d)); })(tt); tt += gap; gap *= 1.12; } }
        var done = false;
        function stopped() {
          if (done) return; done = true; busy = false;
          // القطاع الذي يقع تحت المؤشر فعليًّا بحسب زاوية التوقف
          var ang = ((360 - (rot % 360)) % 360 + 360) % 360, idx = Math.floor(ang / 60) % 6;
          rotor.classList.add('glow'); setTimeout(function () { rotor.classList.remove('glow'); }, 900);
          ask(cats[idx]);
        }
        rotor.addEventListener('transitionend', stopped, { once: true });
        timers.push(setTimeout(stopped, dur + 400));
      };
      function ask(cat) {
        var pool = MD.wheel[cat.id].filter(function (q) { return !used[q.id]; });
        if (!pool.length) pool = MD.wheel[cat.id];
        var q = MD.ui.pickByLevel(pool, lvl(), 1)[0]; used[q.id] = 1; wait = true;
        clear(qbox);
        var stage = h('div', { class: 'card q-card pop' }, h('span', { class: 'pill gold', text: 'المجال: ' + cat.name }));
        var fb = h('div', { class: 'feedback hidden', 'aria-live': 'polite' });
        qbox.appendChild(stage); qbox.appendChild(fb);
        Round.mcq(q, stage, {
          submit: function (r) {
            var p = Core.award(r.ok, lvl(), r.el); earned += p; spins++;
            if (r.ok) correct++; else { wrong++; mistakes.push({ q: '[' + cat.name + '] ' + q.q, chosen: r.chosen, answer: r.answer, exp: r.exp }); }
            fb.className = 'feedback ' + (r.ok ? 'ok' : 'bad') + ' pop'; clear(fb);
            fb.appendChild(h('b', { text: r.ok ? Core.praise() : Core.retry() }));
            if (r.ok) fb.appendChild(h('span', { class: 'plus', text: ' +' + p })); else fb.appendChild(h('p', { text: 'الإجابة الصحيحة هي: ' + r.answer }));
            if (r.exp) fb.appendChild(h('p', { class: 'exp', text: r.exp }));
            if (!r.ok && !MD.reduceMotion) stage.classList.add('shake');
            head(); wait = false;
            if (spins >= N) { fb.appendChild(h('button', { class: 'btn', type: 'button', text: 'عرض النتيجة', onclick: finish })); spinBtn.disabled = true; }
            else spinBtn.disabled = false;
          }
        });
      }
      function finish() {
        if (busy || (wait && spins < N && false)) return;
        var lines = [], sealNew = false, full = spins >= N;
        if (full && wrong === 0) { Store.addPoints(30); earned += 30; lines.push('إكمال الجولة دون أخطاء: +30 نقطة إضافية.'); }
        var passed = full && correct / N >= 0.8;
        if (passed) { var r = Core.pass('challenges'); if (r.first) { sealNew = true; earned += r.bonus; } }
        else if (!Store.hasSeal('challenges')) lines.push(full ? 'تحتاج إلى 80% إجابات صحيحة في عشر دورات للحصول على الختم.' : 'أتمم عشر دورات بنسبة نجاح 80% للحصول على الختم.');
        Store.gameDone('wheel', 'عجلة الضاد');
        Core.result(box, { title: 'عجلة الضاد', levelName: MD.LEVELS[lvl() - 1].name, correct: correct, wrong: wrong, total: spins, points: earned, lines: lines, sealNew: sealNew, sealPassed: Store.hasSeal('challenges'), sealName: 'مرفأ التحديات', mistakes: mistakes, again: function () { play(box); }, back: BACK, portHref: BACK });
      }
    }
  };
  MD.onLeave(function () { timers.splice(0).forEach(clearTimeout); });

  function wheelSVG(cats) {
    function pt(r, a) { var t = a * Math.PI / 180; return (r * Math.sin(t)).toFixed(2) + ',' + (-r * Math.cos(t)).toFixed(2); }
    var s = '<svg viewBox="-215 -215 430 430" role="img" aria-label="عجلة الضاد: النحو، الإملاء، المعاني، البلاغة، الأدب، الألغاز"><defs><radialGradient id="wg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F6E3B0"/><stop offset="1" stop-color="#C5A363"/></radialGradient></defs>';
    s += '<circle r="206" fill="#5b3a1e"/><circle r="200" fill="#7a4e27" stroke="#E9CE94" stroke-width="3"/>';
    for (var k = 0; k < 12; k++) s += '<g transform="rotate(' + k * 30 + ')"><rect x="-9" y="-212" width="18" height="30" rx="8" fill="#8a5a2c" stroke="#E9CE94" stroke-width="2"/></g>';
    s += '<circle r="178" fill="#C5A363"/>';
    cats.forEach(function (c, i) {
      var a0 = i * 60, a1 = a0 + 60, light = (c.color === '#E9CE94' || c.color === '#C5A363');
      s += '<path d="M0,0 L' + pt(170, a0) + ' A170,170 0 0 1 ' + pt(170, a1) + ' Z" fill="' + c.color + '" stroke="#F8F3E7" stroke-width="3"/>';
      s += '<g transform="rotate(' + (a0 + 30) + ')"><text y="-112" text-anchor="middle" font-family="Cairo,sans-serif" font-weight="800" font-size="24" fill="' + (light ? '#174C50' : '#F8F3E7') + '">' + c.name + '</text></g>';
    });
    s += '<circle r="52" fill="url(#wg)" stroke="#174C50" stroke-width="5"/><circle r="40" fill="#F8F3E7" stroke="#C5A363" stroke-width="2"/>';
    s += '<text y="18" text-anchor="middle" font-family="Amiri,serif" font-weight="700" font-size="56" fill="#174C50">ض</text></svg>';
    return s;
  }

  /* ===================== 2) صائد الجذور ===================== */
  G.roots = function (box) {
    G.shell(box, {
      title: 'صائد الجذور', intro: 'تظهر كلمة وتحتها حروفها مبعثرة. اضغط ثلاثة حروف بالترتيب لتكوّن جذر الكلمة. يمكنك حذف أي حرف اخترتَه قبل التأكيد. ثماني إجابات صحيحة من عشر تمنحك ختم مرفأ التحديات.',
      levels: true, levelNote: 'المستوى يحدد طول الكلمة وكثرة الزوائد.', start: start
    });
    function start() {
      Round.run(box, {
        game: 'roots', title: 'صائد الجذور', port: 'challenges', need: 8, level: lvl(), showLevel: true, back: BACK, others: BACK,
        build: function () {
          var pool = MD.roots.map(function (r, i) { var L = r[0].length; return { id: 'rt-' + i, word: r[0], root: r[1], exp: r[2], level: L <= 5 ? 1 : L === 6 ? 2 : 3 }; });
          return MD.ui.pickByLevel(pool, lvl(), 10);
        },
        renderer: function (it, stage, api) {
          Round.tiles({
            prompt: 'استخرج الجذر اللغوي لكلمة «' + it.word + '»', hint: 'اختر ثلاثة حروف بالترتيب', tiles: it.word.split(''), min: 3, joiner: ' ',
            check: function (g) { return g.length === 3 && g.join('') === it.root; },
            answerText: it.root.split('').join(' ') + ' — ' + it.word, exp: 'جذر «' + it.word + '» هو «' + it.root.split('').join(' ') + '». ' + it.exp
          }, stage, api);
          // تُبنى البطاقات من حروف الكلمة؛ كل بطاقة بمعرّفها فتصح الحروف المتكررة (مثل ر ر في «استقرار»)
        }
      });
    }
  };

  /* ===================== 3) تحدّي الستين ثانية ===================== */
  G.sixty = function (box) {
    G.shell(box, {
      title: 'تحدّي الستين ثانية', intro: 'أجب عن أكبر عدد من الأسئلة في ستين ثانية. سؤال واحد في كل مرة وثلاثة خيارات، والمؤقت لا يتوقف عند الانتقال بين الأسئلة. ثماني إجابات صحيحة تمنحك ختم مرفأ التحديات.',
      startLabel: 'ابدأ التحدي', start: play, extra: h('p', { class: 'muted', text: 'أفضل نتيجة محلية: ' + Store.get().best.sixty + ' إجابة صحيحة' })
    });
    function play() {
      clear(box);
      var queue = shuffle(MD.quick), qi = 0, correct = 0, wrong = 0, earned = 0, mistakes = [], ended = false, answered = false;
      var DUR = 60000, t0 = Date.now(), tick;
      var timerEl = h('div', { class: 'timer', role: 'timer', 'aria-live': 'off' }), barEl = h('i', { style: { width: '100%' } });
      var stage = h('div', { class: 'card q-card' });
      box.appendChild(h('div', { class: 'round-head' }, h('h3', { text: 'تحدّي الستين ثانية' }), h('div', { class: 'round-meta' }, timerEl, h('span', { class: 'pill gold', id: 'sx-c', text: 'صحيحة: 0' })), h('div', { class: 'bar' }, barEl)));
      box.appendChild(stage);
      MD.onLeave(function () { ended = true; clearInterval(tick); });
      tick = setInterval(update, 200);
      function update() {
        var left = Math.max(0, DUR - (Date.now() - t0));
        timerEl.textContent = Math.ceil(left / 1000) + ' ث'; barEl.style.width = (left / DUR * 100) + '%';
        timerEl.classList.toggle('low', left < 10000);
        if (left <= 0) end();
      }
      function next() {
        if (ended) return;
        if (qi >= queue.length) return end();
        answered = false; clear(stage);
        var it = queue[qi++];
        Round.mcq(it, stage, { submit: function (r) {
          if (answered || ended) return; answered = true;
          earned += Core.award(r.ok, 1, r.el);
          if (r.ok) correct++; else { wrong++; mistakes.push({ q: it.q, chosen: r.chosen, answer: r.answer, exp: r.exp }); }
          document.getElementById('sx-c').textContent = 'صحيحة: ' + correct;
          setTimeout(next, r.ok ? 250 : 650);
        } });
      }
      next();
      function end() {
        if (ended && !tick) return; ended = true; clearInterval(tick); tick = null;
        var lines = [], sealNew = false, best = Store.get().best;
        if (correct > best.sixty) { best.sixty = correct; Store.save(); lines.push('نتيجة جديدة هي الأفضل محليًّا!'); } else lines.push('أفضل نتيجة محلية سابقة: ' + best.sixty);
        lines.push('مجموع الأسئلة المجاب عنها: ' + (correct + wrong));
        if (wrong === 0 && correct >= 8) { Store.addPoints(30); earned += 30; lines.push('إكمال الجولة دون أخطاء: +30 نقطة إضافية.'); }
        if (correct >= 8) { var r = Core.pass('challenges'); if (r.first) { sealNew = true; earned += r.bonus; } }
        else if (!Store.hasSeal('challenges')) lines.push('تحتاج إلى 8 إجابات صحيحة على الأقل للحصول على الختم.');
        Store.gameDone('sixty', 'تحدّي الستين ثانية');
        Core.result(box, { title: 'تحدّي الستين ثانية', correct: correct, wrong: wrong, total: correct + wrong, points: earned, lines: lines, sealNew: sealNew, sealPassed: Store.hasSeal('challenges'), sealName: 'مرفأ التحديات', mistakes: mistakes, again: play, back: BACK, portHref: BACK });
      }
    }
  };

  /* ===================== 4) اكتشف الخطأ ===================== */
  G.errors = function (box) {
    G.shell(box, {
      title: 'اكتشف الخطأ', intro: 'في كل جملة كلمة واحدة خاطئة إملائيًّا أو نحويًّا. اضغط عليها، ثم اقرأ التصحيح وشرح القاعدة. ثماني إجابات صحيحة من عشر تمنحك الختم.',
      levels: true, levelNote: 'المستوى الأول إملائي، والأعلى يضيف الأخطاء النحوية.', start: function () {
        Round.run(box, {
          game: 'errors', title: 'اكتشف الخطأ', port: 'challenges', need: 8, level: lvl(), showLevel: true, back: BACK, others: BACK,
          build: function () { return MD.ui.pickByLevel(MD.errors, lvl(), 10).map(function (e) { return { s: e.s, ask: 'اضغط على الكلمة الخاطئة في الجملة', target: e.wrong, fix: e.fix, exp: 'التصحيح: «' + e.fix + '». ' + e.exp }; }); },
          renderer: Round.words
        });
      }
    });
  };

  /* ===================== 5) ذاكرة الكلمات ===================== */
  G.memory = function (box) {
    var mode = 'syn';
    var sel = h('div', { class: 'level-picker' });
    function drawSel() {
      clear(sel); sel.appendChild(h('span', { class: 'lp-label', text: 'نوع المطابقة:' }));
      [['syn', 'مطابقة المترادفات'], ['ant', 'مطابقة الأضداد']].forEach(function (m) {
        sel.appendChild(h('button', { type: 'button', class: 'chip' + (mode === m[0] ? ' on' : ''), text: m[1], onclick: function () { mode = m[0]; drawSel(); } }));
      });
    }
    drawSel();
    G.shell(box, {
      title: 'ذاكرة الكلمات', intro: 'اقلب بطاقتين لتجد الكلمة ونظيرتها. في وضع المترادفات تطابق كلمتين متقاربتين في المعنى، وفي وضع الأضداد تطابق كلمتين متقابلتين. إكمال اللعبة يمنحك ختم مرفأ التحديات.',
      extra: sel, levels: true, levelNote: 'سهل: 6 أزواج · متوسط: 8 · متقدم: 12', start: function () { play(); }
    });
    function play() {
      clear(box);
      var L = lvl(), n = MD.memory.pairs[L], bank = MD.memory[mode], pairs = shuffle(bank).slice(0, n);
      var cards = [];
      pairs.forEach(function (p, i) { cards.push({ pid: i, text: p[0] }, { pid: i, text: p[1] }); });
      cards = shuffle(cards);
      var first = null, lock = false, attempts = 0, matched = 0, wrongN = 0, earned = 0, start = null, tick = null, over = false;
      var timeEl = h('span', { class: 'pill', text: 'الوقت: 0:00' }), attEl = h('span', { class: 'pill', text: 'المحاولات: 0' }), pairEl = h('span', { class: 'pill gold', text: 'الأزواج: 0 / ' + n });
      var grid = h('div', { class: 'mem-grid cols-' + (n === 12 ? 6 : 4), role: 'group', 'aria-label': 'بطاقات الذاكرة' });
      box.appendChild(h('div', { class: 'round-head' }, h('h3', { text: 'ذاكرة الكلمات — ' + (mode === 'syn' ? 'مطابقة المترادفات' : 'مطابقة الأضداد') }), h('div', { class: 'round-meta' }, timeEl, attEl, pairEl)));
      box.appendChild(grid);
      MD.onLeave(function () { over = true; clearInterval(tick); });
      cards.forEach(function (c) {
        var el = h('button', { class: 'mcard', type: 'button', 'aria-label': 'بطاقة مغلقة' },
          h('span', { class: 'face front', 'aria-hidden': 'true', text: 'ض' }), h('span', { class: 'face back', text: c.text }));
        c.el = el;
        el.addEventListener('click', function () {
          if (lock || over || c.done || c.open) return;
          if (!start) { start = Date.now(); tick = setInterval(function () { timeEl.textContent = 'الوقت: ' + fmt(Date.now() - start); }, 500); }
          c.open = true; el.classList.add('flip'); el.setAttribute('aria-label', c.text);
          if (!first) { first = c; return; }
          attempts++; attEl.textContent = 'المحاولات: ' + attempts;
          if (first.pid === c.pid) {
            first.done = c.done = true; first.el.classList.add('ok'); el.classList.add('ok'); matched++; first = null;
            earned += Core.award(true, L, el); pairEl.textContent = 'الأزواج: ' + matched + ' / ' + n;
            if (matched === n) finish();
          } else {
            lock = true; wrongN++; Store.record(false); MD.Sound.play('bad'); var a = first; first = null;
            setTimeout(function () { [a, c].forEach(function (x) { x.open = false; x.el.classList.remove('flip'); x.el.setAttribute('aria-label', 'بطاقة مغلقة'); }); lock = false; }, 900);
          }
        });
        grid.appendChild(el);
      });
      function fmt(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
      function finish() {
        over = true; clearInterval(tick);
        var ms = Date.now() - start, lines = ['عدد المحاولات: ' + attempts, 'الوقت المستغرق: ' + fmt(ms), 'الأزواج المكتملة: ' + matched];
        var key = mode + L, best = Store.get().best.memory;
        if (!best[key] || ms < best[key]) { best[key] = ms; Store.save(); lines.push('أفضل وقت جديد لهذا المستوى!'); } else lines.push('أفضل وقت محلي لهذا المستوى: ' + fmt(best[key]));
        if (wrongN === 0) { Store.addPoints(30); earned += 30; lines.push('إكمال الجولة دون أخطاء: +30 نقطة إضافية.'); }
        var r = Core.pass('challenges'), sealNew = r.first; if (sealNew) earned += r.bonus;
        Store.gameDone('memory', 'ذاكرة الكلمات');
        setTimeout(function () { Core.result(box, { title: 'ذاكرة الكلمات', levelName: MD.LEVELS[L - 1].name, correct: matched, wrong: wrongN, total: matched + wrongN, points: earned, lines: lines, sealNew: sealNew, sealPassed: true, sealName: 'مرفأ التحديات', again: play, back: BACK, portHref: BACK }); }, 700);
      }
    }
  };

  /* ===================== 6) صندوق الكنوز ===================== */
  function aliKey(s) { return MD.ui.normAns(s).replace(/[أإآ]/g, 'ا').replace(/ة$/, 'ة'); }
  G.treasure = function (box) {
    G.shell(box, {
      title: 'صندوق الكنوز', intro: 'صندوق ذهبي مغلق بخمسة أقفال. حلّ لغزًا لتفتح كل قفل، وعند فتح الأقفال الخمسة ينفتح الصندوق وتظهر العملات الذهبية. لا يُشترط التشكيل في إجاباتك.',
      startLabel: 'ابدأ فتح الصندوق', start: play
    });
    function play() {
      clear(box);
      var all = shuffle(MD.treasure), puzzles = all.slice(0, 5), reserve = all.slice(5), opened = 0, cur = 0, tries = 0, earned = 0, wrongN = 0, done = false;
      var locks = h('div', { class: 'locks', role: 'list', 'aria-label': 'الأقفال' });
      for (var i = 0; i < 5; i++) locks.appendChild(h('div', { class: 'lock', role: 'listitem', 'aria-label': 'قفل ' + (i + 1) + ' مغلق' }, lockSVG()));
      var chest = h('div', { class: 'chest' }, h('div', { class: 'chest-closed', html: chestSVG() }), h('img', { class: 'chest-open', src: 'assets/images/challenges.webp', alt: 'صندوق الكنوز مفتوحًا وتظهر منه العملات الذهبية', loading: 'lazy' }));
      var qcard = h('div', { class: 'card q-card' });
      box.appendChild(h('div', { class: 'treasure-top' }, chest, locks));
      box.appendChild(qcard);
      show();
      function show() {
        clear(qcard);
        var p = puzzles[cur];
        var input = h('input', { type: 'text', class: 'txt', 'aria-label': 'إجابتك', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'اكتب إجابتك هنا' });
        var msg = h('div', { class: 'feedback hidden', 'aria-live': 'polite' });
        var go = h('button', { class: 'btn', type: 'button', text: 'افتح القفل ' + (opened + 1), onclick: check });
        var skip = h('button', { class: 'btn ghost hidden', type: 'button', text: 'اكشف الإجابة وانتقل إلى لغز آخر', onclick: function () {
          if (!reserve.length) return;
          msg.className = 'feedback bad pop'; msg.textContent = 'الإجابة هي: «' + p.answer + '». ' + p.exp;
          puzzles[cur] = reserve.shift(); tries = 0; skip.disabled = go.disabled = input.disabled = true;
          setTimeout(show, 2200);
        } });
        qcard.appendChild(h('p', { class: 'pill gold', text: 'القفل ' + (opened + 1) + ' من 5' }));
        qcard.appendChild(h('p', { class: 'q-text', text: p.q }));
        qcard.appendChild(h('div', { class: 'row-input' }, input, go));
        qcard.appendChild(msg); qcard.appendChild(skip);
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
        input.focus({ preventScroll: true });
        function check() {
          if (done || !input.value.trim()) return;
          var v = aliKey(input.value), ok = [p.answer].concat(p.alts).some(function (a) { return aliKey(a) === v; });
          if (ok) {
            earned += Core.award(true, 1, go); input.disabled = go.disabled = true;
            var lk = locks.children[opened]; lk.classList.add('open'); lk.setAttribute('aria-label', 'قفل ' + (opened + 1) + ' مفتوح'); MD.Sound.play('seal');
            msg.className = 'feedback ok pop'; msg.textContent = Core.praise() + ' ' + p.exp; opened++; cur++; tries = 0;
            if (opened === 5) setTimeout(finish, 900); else setTimeout(show, 1500);
          } else {
            tries++; wrongN++; Core.award(false, 1, go); qcard.classList.remove('shake'); void qcard.offsetWidth; if (!MD.reduceMotion) qcard.classList.add('shake');
            msg.className = 'feedback bad pop'; msg.textContent = Core.retry() + ' جرّب مرة أخرى.';
            if (tries >= 2 && reserve.length) skip.classList.remove('hidden');
          }
        }
      }
      function finish() {
        done = true; chest.classList.add('opened'); MD.Sound.play('open'); if (!MD.reduceMotion) MD.ui.celebrate();
        var lines = ['فُتحت الأقفال الخمسة، وانفتح صندوق الكنوز!'], sealNew = false;
        if (wrongN === 0) { Store.addPoints(30); earned += 30; lines.push('إكمال الجولة دون أخطاء: +30 نقطة إضافية.'); }
        var r = Core.pass('challenges'); if (r.first) { sealNew = true; earned += r.bonus; }
        Store.gameDone('treasure', 'صندوق الكنوز');
        setTimeout(function () {
          var rbox = h('div'); box.appendChild(rbox);
          Core.result(rbox, { title: 'صندوق الكنوز', correct: 5, wrong: wrongN, total: 5 + wrongN, points: earned, lines: lines, sealNew: sealNew, sealPassed: true, sealName: 'مرفأ التحديات', again: play, back: BACK, portHref: BACK });
        }, 1800);
      }
    }
  };
  function lockSVG() {
    var d = document.createElement('span'); d.className = 'lock-ico';
    d.innerHTML = '<svg viewBox="0 0 40 48" aria-hidden="true"><path class="shackle" d="M11 21v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#C5A363" stroke-width="4"/><rect x="5" y="20" width="30" height="24" rx="5" fill="#C5A363" stroke="#174C50" stroke-width="2"/><circle cx="20" cy="31" r="3.5" fill="#174C50"/><rect x="18.5" y="31" width="3" height="8" rx="1.5" fill="#174C50"/></svg>';
    return d;
  }
  function chestSVG() {
    return '<svg viewBox="0 0 220 170" role="img" aria-label="صندوق كنوز ذهبي مغلق"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#E9CE94"/><stop offset="1" stop-color="#B58F4A"/></linearGradient></defs>' +
      '<rect x="20" y="70" width="180" height="85" rx="10" fill="#287B80" stroke="url(#gg)" stroke-width="6"/>' +
      '<path d="M20 78 Q20 22 110 22 Q200 22 200 78Z" fill="#174C50" stroke="url(#gg)" stroke-width="6"/>' +
      '<rect x="20" y="70" width="180" height="12" fill="url(#gg)"/><rect x="62" y="22" width="12" height="133" fill="url(#gg)"/><rect x="146" y="22" width="12" height="133" fill="url(#gg)"/>' +
      '<rect x="94" y="68" width="32" height="38" rx="6" fill="url(#gg)" stroke="#174C50" stroke-width="3"/><circle cx="110" cy="84" r="5" fill="#174C50"/><rect x="108" y="86" width="4" height="12" fill="#174C50"/></svg>';
  }
})(window.MD);
