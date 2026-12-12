/* أدوات الواجهة: بناء العناصر، الخلط، الصوت، احتساب النقاط، بطاقة النتائج */
(function (MD) {
  'use strict';
  var Store = MD.Store;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  MD.reduceMotion = reduce;

  /* ---------- عناصر ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(el, x); });
    else if (c instanceof Node) el.appendChild(c);
    else el.appendChild(document.createTextNode(String(c)));
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  /* ---------- عشوائية: Fisher–Yates ---------- */
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // اختيار n عنصرًا مع تفضيل المستوى المطلوب ثم الأقرب إليه
  function pickByLevel(pool, level, n) {
    var groups = {};
    pool.forEach(function (q) { var d = Math.abs((q.level || 1) - level); (groups[d] = groups[d] || []).push(q); });
    var out = [];
    Object.keys(groups).sort().forEach(function (d) { out = out.concat(shuffle(groups[d])); });
    return shuffle(out.slice(0, n));
  }
  function sample(pool, n) { return shuffle(pool).slice(0, n); }

  /* ---------- تطبيع الإجابات العربية ---------- */
  var DIAC = /[ً-ٰٟـ]/g;
  function normAns(s) {
    s = String(s == null ? '' : s).replace(DIAC, '').replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); });
    return s.replace(/\s+/g, ' ').trim();
  }

  /* ---------- صوت (Web Audio) — مغلق افتراضيًّا ---------- */
  var ac = null, ambient = null;
  function ctx() {
    if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, t0, dur, type, vol) {
    var a = ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, a.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, a.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
  }
  var SOUNDS = {
    ok: function () { tone(660, 0, 0.14); tone(880, 0.11, 0.2); },
    bad: function () { tone(300, 0, 0.18, 'triangle', 0.08); tone(250, 0.12, 0.22, 'triangle', 0.06); },
    tick: function () { tone(1200, 0, 0.03, 'square', 0.03); },
    open: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.09, 0.4); }); },
    seal: function () { tone(180, 0, 0.12, 'sine', 0.2); tone(540, 0.1, 0.25); tone(810, 0.2, 0.3); },
    done: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.12, 0.35); }); },
    coin: function () { tone(1568, 0, 0.08, 'triangle', 0.07); tone(2093, 0.06, 0.12, 'triangle', 0.06); }
  };
  MD.Sound = {
    on: function () { return !!Store.get().sound; },
    play: function (n) { if (Store.get().sound && SOUNDS[n]) try { SOUNDS[n](); } catch (e) {} },
    set: function (b) {
      Store.setSound(b);
      if (b) { ctx(); this.play('coin'); this.ambient(true); } else this.ambient(false);
    },
    // صوت أمواج خفيف: ضجيج مرشَّح بتضمين بطيء
    ambient: function (b) {
      var a = ctx(); if (!a) return;
      if (ambient) { try { ambient.src.stop(); } catch (e) {} ambient = null; }
      if (!b) return;
      var len = a.sampleRate * 4, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      var src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
      var g = a.createGain(); g.gain.value = 0.05;
      var lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.12; lg.gain.value = 0.035;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
      ambient = { src: src };
    }
  };

  /* ---------- رسائل التغذية الراجعة ---------- */
  var PRAISE = ['أحسنت!', 'إجابة صحيحة.', 'رائع، أضفتَ كنزًا جديدًا إلى رحلتك.', 'واصل الإبحار.', 'أحسنتَ الاختيار.', 'خطوة جديدة نحو الإتقان.'];
  var RETRY = ['لا بأس، تعلّمْ من هذه المحاولة.', 'لكل رحلة فرصة جديدة للاكتشاف.', 'تأمّلِ القاعدة، ثم واصل التحدي.', 'حاولْ مرة أخرى في الجولة القادمة.'];
  var Core = MD.Core = {};
  Core.praise = function () { return PRAISE[Math.floor(Math.random() * PRAISE.length)]; };
  Core.retry = function () { return RETRY[Math.floor(Math.random() * RETRY.length)]; };

  /* ---------- تحريك عملة نحو عداد النقاط ---------- */
  function flyCoin(fromEl) {
    var to = document.getElementById('pts-chip');
    if (reduce || !fromEl || !to || !fromEl.getBoundingClientRect) return;
    var a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect();
    var c = h('span', { class: 'fly-coin', 'aria-hidden': 'true', text: 'ض' });
    c.style.left = (a.left + a.width / 2 - 14) + 'px'; c.style.top = (a.top + a.height / 2 - 14) + 'px';
    document.body.appendChild(c);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    if (c.animate) {
      var an = c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.5)', opacity: .4 }], { duration: 750, easing: 'cubic-bezier(.5,0,.8,.4)' });
      an.onfinish = function () { c.remove(); to.classList.add('bump'); setTimeout(function () { to.classList.remove('bump'); }, 400); };
    } else c.remove();
  }

  /* ---------- احتساب الإجابة: مرة واحدة لكل سؤال ---------- */
  // يعيد عدد النقاط الممنوحة. لا خصم عند الخطأ.
  Core.award = function (ok, level, srcEl) {
    Store.record(ok);
    var pts = 0;
    if (ok) { pts = MD.LEVELS[(level || 1) - 1].pts; Store.addPoints(pts); flyCoin(srcEl); MD.Sound.play('ok'); }
    else MD.Sound.play('bad');
    return pts;
  };
  Core.sealToast = function (res) {
    if (res && res.first) { MD.Sound.play(res.all ? 'done' : 'seal'); MD.ui.toast(res.all ? 'مبارك! لقد أتممتَ رحلتك في مرافئ الضاد، واكتشفتَ كنوز اللغة العربية.' : 'حصلتَ على ختم جديد! +' + res.bonus + ' نقطة'); if (res.all) MD.ui.celebrate(); }
  };
  Core.pass = function (portId) { var r = Store.completePort(portId); Core.sealToast(r); return r; };

  /* ---------- إشعار ---------- */
  function toast(msg) {
    var t = h('div', { class: 'toast', role: 'status', text: msg });
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); }, 3800);
  }
  function celebrate() {
    if (reduce) return;
    var box = h('div', { class: 'celebrate', 'aria-hidden': 'true' });
    for (var i = 0; i < 42; i++) {
      var s = h('i', { text: i % 3 ? '✦' : 'ض' });
      s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = Math.random() * 1.2 + 's';
      s.style.fontSize = 14 + Math.random() * 22 + 'px'; s.style.animationDuration = 2.4 + Math.random() * 2 + 's';
      box.appendChild(s);
    }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 5200);
  }

  /* ---------- اختيار المستوى ---------- */
  function levelPicker(onChange, note) {
    var wrap = h('div', { class: 'level-picker', role: 'radiogroup', 'aria-label': 'مستوى الإبحار' });
    function draw() {
      clear(wrap);
      wrap.appendChild(h('span', { class: 'lp-label', text: 'مستوى الإبحار:' }));
      MD.LEVELS.forEach(function (l) {
        wrap.appendChild(h('button', {
          type: 'button', class: 'chip' + (Store.get().level === l.id ? ' on' : ''), role: 'radio', 'aria-checked': String(Store.get().level === l.id),
          title: l.note, text: l.name + ' · ' + l.pts + ' نقاط', onclick: function () { Store.setLevel(l.id); draw(); onChange && onChange(l.id); }
        }));
      });
      if (note) wrap.appendChild(h('span', { class: 'lp-note', text: note }));
    }
    draw(); return wrap;
  }

  /* ---------- بطاقة النتائج ---------- */
  Core.result = function (box, o) {
    clear(box);
    var pct = o.total ? Math.round(o.correct / o.total * 100) : 0;
    var msg = pct === 100 ? 'نتيجة مثالية! أبحرتَ بمهارة.' : pct >= 80 ? 'أحسنت! أنت على الطريق الصحيح.' : pct >= 50 ? 'رحلة جيدة، ولكل رحلة فرصة جديدة للاكتشاف.' : 'لا بأس، تعلّم من هذه المحاولة وأعد التحدي.';
    var card = h('section', { class: 'card result-card pop' },
      h('h2', { text: 'نتيجة: ' + o.title }),
      h('p', { class: 'muted', text: o.levelName ? 'المستوى: ' + o.levelName : '' }),
      h('div', { class: 'res-grid' },
        stat('إجابات صحيحة', o.correct), stat('إجابات خاطئة', o.wrong), stat('النتيجة', o.total ? o.correct + ' / ' + o.total : String(o.correct)), stat('النسبة', pct + '%'),
        h('div', { class: 'stat coin' }, h('b', { text: '+' + o.points }), h('span', { text: 'عملات ذهبية مكتسبة' }))),
      (o.lines || []).map(function (l) { return h('p', { class: 'res-line', text: l }); }),
      o.sealNew ? h('div', { class: 'seal-note', text: 'حصلتَ على ختم ' + o.sealName + '!' }) : (o.sealPassed ? h('div', { class: 'seal-note soft', text: 'ختم ' + o.sealName + ' مكتسب لديك.' }) : null),
      h('p', { class: 'res-msg', text: msg }));
    var btns = h('div', { class: 'btn-row' });
    if (o.again) btns.appendChild(h('button', { class: 'btn', type: 'button', text: 'أعد التحدي', onclick: o.again }));
    if (o.mistakes && o.mistakes.length) {
      var rev = h('div', { class: 'review hidden' }, o.mistakes.map(function (m) {
        return h('div', { class: 'rev-item' }, h('p', { class: 'rev-q', text: m.q }), h('p', { class: 'rev-bad', text: 'اخترتَ: ' + m.chosen }), h('p', { class: 'rev-good', text: 'الإجابة الصحيحة: ' + m.answer }), m.exp ? h('p', { class: 'rev-exp', text: m.exp }) : null);
      }));
      btns.appendChild(h('button', { class: 'btn teal', type: 'button', text: 'راجع أخطاءك (' + o.mistakes.length + ')', onclick: function () { rev.classList.toggle('hidden'); } }));
      card.appendChild(btns); card.appendChild(rev);
    } else card.appendChild(btns);
    btns.appendChild(h('a', { class: 'btn ghost', href: o.others || o.back, text: 'انتقل إلى نشاط آخر' }));
    btns.appendChild(h('a', { class: 'btn ghost', href: o.portHref, text: 'عد إلى المرفأ' }));
    btns.appendChild(h('a', { class: 'btn ghost', href: '#/passport', text: 'افتح جواز الإبحار' }));
    box.appendChild(card);
    card.scrollIntoView && card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    function stat(l, v) { return h('div', { class: 'stat' }, h('b', { text: String(v) }), h('span', { text: l })); }
  };

  MD.ui = { h: h, clear: clear, shuffle: shuffle, sample: sample, pickByLevel: pickByLevel, normAns: normAns, toast: toast, celebrate: celebrate, levelPicker: levelPicker, flyCoin: flyCoin };
})(window.MD);
