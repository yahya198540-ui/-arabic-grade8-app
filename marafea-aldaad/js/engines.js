/* محرّك الجولات العام + عارضات الأسئلة: اختيار، كلمات الجملة، بطاقات حروف */
(function (MD) {
  'use strict';
  var h = MD.ui.h, clear = MD.ui.clear, shuffle = MD.ui.shuffle, Store = MD.Store, Core = MD.Core;
  var Round = MD.Round = {};

  function portOf(id) { return MD.PORTS.filter(function (p) { return p.id === id; })[0]; }

  /* cfg: {game, title, port, build():items, level, need, back, others, renderer, perfectBonus} */
  Round.run = function (box, cfg) {
    var level = cfg.level || 1, items = cfg.build(), n = items.length, i = 0, correct = 0, wrong = 0, earned = 0, mistakes = [], answered = false;
    var port = portOf(cfg.port);
    function again() { Round.run(box, cfg); }

    function show() {
      answered = false; clear(box);
      var head = h('div', { class: 'round-head' },
        h('h3', { text: cfg.title }),
        h('div', { class: 'round-meta' }, h('span', { class: 'pill', text: 'السؤال ' + (i + 1) + ' من ' + n }), h('span', { class: 'pill gold', text: 'الصحيحة: ' + correct })),
        h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: { width: (i / n * 100) + '%' } })));
      var stage = h('div', { class: 'card q-card pop' });
      var fb = h('div', { class: 'feedback hidden', 'aria-live': 'polite' });
      var next = h('button', { class: 'btn hidden', type: 'button', text: i === n - 1 ? 'عرض النتيجة' : 'السؤال التالي', onclick: function () { i++; i < n ? show() : finish(); } });
      box.appendChild(head); box.appendChild(stage); box.appendChild(fb); box.appendChild(next);
      var api = {
        submit: function (r) {
          if (answered) return; answered = true;
          var p = Core.award(r.ok, level, r.el || stage);
          earned += p; if (r.ok) correct++; else { wrong++; mistakes.push({ q: r.q, chosen: r.chosen, answer: r.answer, exp: r.exp }); }
          fb.className = 'feedback ' + (r.ok ? 'ok' : 'bad') + ' pop';
          clear(fb);
          fb.appendChild(h('b', { text: r.ok ? Core.praise() : Core.retry() }));
          if (r.ok) fb.appendChild(h('span', { class: 'plus', text: ' +' + p }));
          else fb.appendChild(h('p', { text: 'الإجابة الصحيحة هي: ' + r.answer }));
          if (r.exp) fb.appendChild(h('p', { class: 'exp', text: r.exp }));
          if (!r.ok && !MD.reduceMotion) { stage.classList.add('shake'); }
          next.classList.remove('hidden'); next.focus({ preventScroll: false });
        }
      };
      cfg.renderer(items[i], stage, api);
    }

    function finish() {
      var lines = [], sealNew = false;
      if (cfg.perfectBonus !== false && wrong === 0 && n > 0) { Store.addPoints(30); earned += 30; lines.push('إكمال الجولة دون أخطاء: +30 نقطة إضافية.'); }
      var passed = cfg.need != null && correct >= cfg.need;
      if (passed && cfg.port) { var r = Core.pass(cfg.port); if (r.first) { sealNew = true; earned += r.bonus; } }
      else if (cfg.need != null && cfg.port && !Store.hasSeal(cfg.port)) lines.push('تحتاج إلى ' + cfg.need + ' إجابات صحيحة على الأقل من ' + n + ' للحصول على ختم ' + (port ? port.short : '') + '.');
      Store.gameDone(cfg.game, cfg.title);
      Core.result(box, {
        title: cfg.title, levelName: cfg.showLevel ? MD.LEVELS[level - 1].name : '', correct: correct, wrong: wrong, total: n, points: earned, lines: lines,
        sealNew: sealNew, sealPassed: !!(cfg.port && cfg.need != null && Store.hasSeal(cfg.port)), sealName: port ? port.short : '',
        mistakes: mistakes, again: again, others: cfg.others, back: cfg.back, portHref: '#/port/' + cfg.port
      });
    }
    show();
  };

  /* ---------- عارض: اختيار من متعدد ---------- */
  Round.mcq = function (item, stage, api, qExtra) {
    var opts = shuffle(item.options);
    var list = h('div', { class: 'opts', role: 'group', 'aria-label': 'الخيارات' });
    stage.appendChild(h('p', { class: 'q-text', text: item.q }));
    if (qExtra) stage.appendChild(qExtra);
    opts.forEach(function (o) {
      var b = h('button', { class: 'opt', type: 'button', text: o });
      b.addEventListener('click', function () {
        if (list.dataset.done) return; list.dataset.done = '1';
        var ok = o === item.answer;
        Array.prototype.forEach.call(list.children, function (c) {
          c.disabled = true; if (c.textContent === item.answer) c.classList.add('right');
        });
        if (!ok) b.classList.add('wrong');
        api.submit({ ok: ok, chosen: o, answer: item.answer, exp: item.exp, q: item.q, el: b });
      });
      list.appendChild(b);
    });
    stage.appendChild(list);
  };

  /* ---------- عارض: اختيار كلمة من الجملة ---------- */
  function strip(w) { return w.replace(/[.؟!،]+$/, ''); }
  Round.words = function (item, stage, api) {
    // item: {s, ask, target (الكلمة المطلوبة), exp}
    stage.appendChild(h('p', { class: 'q-text sm', text: item.ask }));
    var list = h('div', { class: 'wordrow', role: 'group', 'aria-label': 'كلمات الجملة' });
    item.s.split(' ').forEach(function (w) {
      var b = h('button', { class: 'wordbtn', type: 'button', text: w });
      b.addEventListener('click', function () {
        if (list.dataset.done) return; list.dataset.done = '1';
        var ok = strip(w) === strip(item.target);
        Array.prototype.forEach.call(list.children, function (c) { c.disabled = true; if (strip(c.textContent) === strip(item.target)) c.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        api.submit({ ok: ok, chosen: strip(w), answer: item.fix ? item.target + ' ← ' + item.fix : item.target, exp: item.exp, q: item.s, el: b });
      });
      list.appendChild(b);
    });
    stage.appendChild(list);
  };

  /* ---------- عارض: بطاقات قابلة للترتيب بالضغط ---------- */
  // item: {prompt, hint, tiles:[labels], joiner, check(sel)->bool, answerText, exp, min}
  Round.tiles = function (item, stage, api) {
    var tiles = shuffle(item.tiles.map(function (l, k) { return { id: k, label: l }; }));
    var sel = [], done = false;
    stage.appendChild(h('p', { class: 'q-text sm', text: item.prompt }));
    if (item.hint) stage.appendChild(h('p', { class: 'hint', text: 'تلميح: ' + item.hint }));
    var ans = h('div', { class: 'tiles-answer', 'aria-label': 'إجابتك' });
    var pool = h('div', { class: 'tiles-pool', role: 'group', 'aria-label': 'البطاقات' });
    var check = h('button', { class: 'btn', type: 'button', text: 'تحقق', disabled: true });
    var reset = h('button', { class: 'btn ghost', type: 'button', text: 'مسح الإجابة' });
    var undo = h('button', { class: 'btn ghost', type: 'button', text: 'حذف آخر بطاقة' });
    stage.appendChild(ans); stage.appendChild(pool);
    stage.appendChild(h('div', { class: 'btn-row' }, check, undo, reset));
    function draw() {
      clear(ans); clear(pool);
      sel.forEach(function (t) {
        ans.appendChild(h('button', { class: 'tile on', type: 'button', text: t.label, 'aria-label': 'إزالة ' + t.label, disabled: done, onclick: function () { sel = sel.filter(function (x) { return x !== t; }); draw(); } }));
      });
      if (!sel.length) ans.appendChild(h('span', { class: 'placeholder', text: 'اضغط البطاقات بالترتيب الصحيح' }));
      tiles.forEach(function (t) {
        if (sel.indexOf(t) < 0) pool.appendChild(h('button', { class: 'tile', type: 'button', text: t.label, disabled: done, onclick: function () { sel.push(t); draw(); } }));
      });
      check.disabled = done || sel.length < (item.min || item.tiles.length);
    }
    undo.onclick = function () { if (!done) { sel.pop(); draw(); } };
    reset.onclick = function () { if (!done) { sel = []; draw(); } };
    check.onclick = function () {
      if (done) return; done = true;
      var got = sel.map(function (t) { return t.label; }), ok = item.check(got);
      draw(); ans.classList.add(ok ? 'ok' : 'bad');
      api.submit({ ok: ok, chosen: got.join(item.joiner || ''), answer: item.answerText, exp: item.exp, q: item.prompt, el: check });
    };
    draw();
  };
})(window.MD);
