/* أقسام المرافئ: عروض المحتوى + إعداد أنشطة الأسئلة */
(function (MD) {
  'use strict';
  var h = MD.ui.h, clear = MD.ui.clear, shuffle = MD.ui.shuffle, sample = MD.ui.sample, Store = MD.Store, Round = MD.Round, G = MD.games;
  var S = MD.sections = {};
  function lvl() { return Store.get().level; }
  function pHref(p) { return '#/port/' + p; }
  function head(box, t, d) { clear(box); box.appendChild(h('div', { class: 'sec-head' }, h('h2', { text: t }), d ? h('p', { class: 'lead', text: d }) : null)); }

  /* نشاط أسئلة قياسي: بطاقة بدء ثم جولة */
  function quiz(port, id, title, intro, o) {
    return function (box) {
      var cfg = Object.assign({ levels: false, need: null, count: 10, renderer: Round.mcq, perfect: true }, o);
      G.shell(box, {
        title: title, intro: intro, levels: cfg.levels, back: pHref(port), extra: cfg.pre ? cfg.pre() : null,
        start: function () {
          Round.run(box, { game: id, title: title, port: port, need: cfg.need, level: cfg.levels ? lvl() : 1, showLevel: cfg.levels, back: pHref(port), others: pHref(port), build: cfg.build, renderer: cfg.renderer });
        }
      });
    };
  }
  function conflict(a, b) {
    var ga = [['الظلام', 'ظلمة أول الليل'], ['الرائحة الطيبة', 'الرائحة الطيبة المنتشرة'], ['الضوء', 'المصباح'], ['المطر', 'قطرات الماء المتكاثفة']];
    if (a === b) return true;
    var A = a.split(' '), B = b.split(' ');
    if (A.some(function (w) { return B.indexOf(w) >= 0 && w.length > 3; })) return true;
    return ga.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; });
  }
  function distract(correct, pool, n) {
    var out = []; shuffle(pool).forEach(function (x) { if (out.length < n && !conflict(correct, x) && out.indexOf(x) < 0 && !out.some(function (o) { return conflict(o, x); })) out.push(x); });
    return out;
  }
  function arText(t, cls) { return h('span', { class: cls || 'ar-ex', text: t }); }

  /* ======================= مرفأ المعرفة ======================= */
  S.knowledge = [
    { id: 'mindmap', title: 'العربية في خريطة', desc: 'خريطة ذهنية بسبعة فروع: النحو والصرف والبلاغة وغيرها.', render: function (box) {
      head(box, 'العربية في خريطة', 'اضغط أي فرع لتعرف تعريفه ومثالًا عليه.');
      var K = MD.knowledge.mindmap, wrap = h('div', { class: 'mm' }), detail = h('div', { class: 'card mm-detail' }, h('p', { class: 'muted', text: 'اختر فرعًا من الخريطة لتظهر تفاصيله هنا.' }));
      var svg = '<svg viewBox="0 0 100 100" class="mm-lines" aria-hidden="true">';
      K.forEach(function (k, i) { var a = (i * 360 / 7 - 90) * Math.PI / 180; svg += '<line x1="50" y1="50" x2="' + (50 + 36 * Math.cos(a)) + '" y2="' + (50 + 36 * Math.sin(a)) + '"/>'; });
      wrap.innerHTML = svg + '</svg>';
      wrap.appendChild(h('div', { class: 'mm-center', text: 'اللغة العربية' }));
      var nodes = [];
      K.forEach(function (k, i) {
        var a = (i * 360 / 7 - 90) * Math.PI / 180;
        var b = h('button', { class: 'mm-node', type: 'button', text: k.t, style: { left: (50 + 36 * Math.cos(a)) + '%', top: (50 + 36 * Math.sin(a)) + '%' }, 'aria-expanded': 'false' });
        b.onclick = function () {
          nodes.forEach(function (n) { n.classList.remove('on'); n.setAttribute('aria-expanded', 'false'); }); b.classList.add('on'); b.setAttribute('aria-expanded', 'true');
          clear(detail); detail.classList.remove('pop'); void detail.offsetWidth; detail.classList.add('pop');
          detail.appendChild(h('h3', { text: k.t })); detail.appendChild(h('p', { text: 'التعريف: ' + k.def }));
          detail.appendChild(h('p', {}, 'المثال: ', arText(k.ex))); detail.appendChild(h('p', { class: 'muted', text: 'التوضيح: ' + k.note }));
        };
        nodes.push(b); wrap.appendChild(b);
      });
      box.appendChild(wrap); box.appendChild(detail);
    } },
    { id: 'day', title: 'اليوم العالمي للغة العربية', desc: 'خط زمني وبطاقات معلومات عن المناسبة.', render: function (box) {
      head(box, 'اليوم العالمي للغة العربية', 'محطات في رحلة الاحتفاء بلغة الضاد.');
      var tl = h('div', { class: 'timeline' });
      MD.knowledge.timeline.forEach(function (e) { tl.appendChild(h('div', { class: 'tl-item pop' }, h('div', { class: 'tl-year', text: e.y }), h('div', { class: 'card' }, h('h3', { text: e.t }), h('p', { text: e.d })))); });
      box.appendChild(tl);
      var g = h('div', { class: 'grid cards-3' }); MD.knowledge.dayCards.forEach(function (t) { g.appendChild(h('div', { class: 'card info-card', text: t })); });
      box.appendChild(g);
    } },
    { id: 'features', title: 'خصائص اللغة العربية', desc: 'ثماني بطاقات تفاعلية: الاشتقاق، الإعراب، التشكيل وغيرها.', render: function (box) {
      head(box, 'خصائص اللغة العربية', 'اضغط البطاقة لتعرف الشرح والمثال.');
      var g = h('div', { class: 'grid cards-4' });
      MD.knowledge.features.forEach(function (f, i) {
        var d = h('div', { class: 'fc-body hidden' }, h('p', { text: f.d }), h('p', {}, 'مثال: ', arText(f.ex)));
        var b = h('button', { class: 'card feat', type: 'button', 'aria-expanded': 'false' }, h('span', { class: 'num', text: String(i + 1) }), h('b', { text: f.t }), d);
        b.onclick = function () { var o = d.classList.toggle('hidden'); b.setAttribute('aria-expanded', String(!o)); b.classList.toggle('open', !o); };
        g.appendChild(b);
      });
      box.appendChild(g);
    } },
    { id: 'know', title: 'هل تعلم؟', desc: 'عشرون معلومة مع التنقل والاختيار العشوائي.', render: function (box) {
      head(box, 'هل تعلم؟', 'تنقّل بين المعلومات أو اختر معلومة عشوائية.');
      var D = MD.knowledge.didYouKnow, i = 0, txt = h('p', { class: 'dyk-text', 'aria-live': 'polite' }), cnt = h('span', { class: 'pill gold' });
      function draw() { txt.textContent = D[i]; cnt.textContent = (i + 1) + ' / ' + D.length; txt.classList.remove('pop'); void txt.offsetWidth; txt.classList.add('pop'); }
      box.appendChild(h('div', { class: 'card dyk' }, cnt, txt, h('div', { class: 'btn-row center' },
        h('button', { class: 'btn ghost', type: 'button', text: 'السابق', onclick: function () { i = (i - 1 + D.length) % D.length; draw(); } }),
        h('button', { class: 'btn', type: 'button', text: 'معلومة عشوائية', onclick: function () { var j; do { j = Math.floor(Math.random() * D.length); } while (j === i && D.length > 1); i = j; draw(); } }),
        h('button', { class: 'btn ghost', type: 'button', text: 'التالي', onclick: function () { i = (i + 1) % D.length; draw(); } }))));
      draw();
    } },
    { id: 'fonts', title: 'معرض الخطوط العربية', desc: 'ستة أنواع من الخطوط مع تعريف بكل منها.', render: function (box) {
      head(box, 'معرض الخطوط العربية', 'العبارة: «لغتي العربية هويتي.» — نعرضها بالخط المناسب حيث يتوفر ملف خط صحيح.');
      var g = h('div', { class: 'grid cards-3' });
      MD.knowledge.calligraphy.forEach(function (c) {
        g.appendChild(h('div', { class: 'card font-card' }, h('h3', { text: c.t }), h('p', { text: c.d }),
          c.font ? h('p', { class: 'font-sample', style: { fontFamily: c.font + ',serif' }, text: 'لغتي العربية هويتي.' })
            : h('p', { class: 'muted note', text: 'لا يتوفر ضمن هذه النسخة ملف خط مجاني مطابق لهذا النوع، لذلك لم نعرض له نموذجًا بصريًّا بخط غير مناسب.' })));
      });
      box.appendChild(g);
    } },
    { id: 'quiz', title: 'اختبر معرفتك', desc: 'عشرة أسئلة عشوائية. ثمانٍ صحيحة تمنحك ختم المرفأ.', game: true,
      render: quiz('knowledge', 'knowledge-quiz', 'اختبر معرفتك', 'عشرة أسئلة عشوائية عن اللغة العربية. أجب عن ثمانية منها على الأقل إجابة صحيحة لتنال ختم مرفأ المعرفة.', {
        levels: true, need: 8, build: function () { return MD.ui.pickByLevel(MD.knowledge.quiz, lvl(), 10); } }) }
  ];

  /* ======================= مرفأ التحديات ======================= */
  S.challenges = [
    { id: 'wheel', title: 'عجلة الضاد', desc: 'عجلة قيادة تدور وتتوقف عند مجال لغوي فيظهر سؤال.', game: true, render: G.wheel },
    { id: 'roots', title: 'صائد الجذور', desc: 'رتّب حروف الجذر الصحيح من بين حروف الكلمة.', game: true, render: G.roots },
    { id: 'sixty', title: 'تحدّي الستين ثانية', desc: 'أسئلة سريعة ومؤقت حقيقي.', game: true, render: G.sixty },
    { id: 'errors', title: 'اكتشف الخطأ', desc: 'جملة فيها خطأ واحد؛ اكتشفه وتعلّم القاعدة.', game: true, render: G.errors },
    { id: 'memory', title: 'ذاكرة الكلمات', desc: 'بطاقات مخفية لمطابقة المترادفات أو الأضداد.', game: true, render: G.memory },
    { id: 'treasure', title: 'صندوق الكنوز', desc: 'حلّ خمسة ألغاز لتفتح خمسة أقفال.', game: true, render: G.treasure }
  ];

  /* ======================= مرفأ البيان ======================= */
  S.rhetoric = [
    { id: 'figures', title: 'فنون تجميل الكلام', desc: 'التشبيه والاستعارة والكناية والطباق والجناس والسجع.', render: function (box) {
      head(box, 'فنون تجميل الكلام', 'ست بطاقات تعليمية بتعريف ومثال وتوضيح.');
      var g = h('div', { class: 'grid cards-2' });
      MD.rhetoric.figures.forEach(function (f, i) {
        g.appendChild(h('article', { class: 'card fig' }, h('span', { class: 'num', text: String(i + 1) }), h('h3', { text: f.t }), h('p', { text: 'التعريف: ' + f.def }), h('p', { class: 'ex-line' }, 'المثال: ', arText(f.ex)),
          h('ul', { class: 'plain' }, f.parts.map(function (p) { return h('li', { text: p }); }))));
      });
      box.appendChild(g);
    } },
    { id: 'discover', title: 'اكتشف الصورة الجمالية', desc: 'اختر النوع البلاغي لكل مثال. ثمانٍ من عشر تمنحك الختم.', game: true,
      render: quiz('rhetoric', 'rh-discover', 'اكتشف الصورة الجمالية', 'يظهر لك مثال في بطاقة، فاختر نوعه البلاغي. ثماني إجابات صحيحة من عشر تمنحك ختم مرفأ البيان.', {
        need: 8, build: function () {
          return sample(MD.rhetoric.discover, 10).map(function (r) {
            var opts = [r[1]].concat(sample(MD.rhetoric.discoverPool.filter(function (x) { return x !== r[1]; }), 2));
            return { q: 'ما الصورة الجمالية في: ' + r[0], options: opts, answer: r[1], exp: r[2] };
          });
        } }) },
    { id: 'pretty', title: 'عبّر بصورة أجمل', desc: 'قارن بين عبارة مباشرة وأخرى تصويرية، وتذوّق الأثر الفني.', game: true,
      render: quiz('rhetoric', 'rh-pretty', 'عبّر بصورة أجمل', 'نشاط تذوق أدبي: يظهر تعبيران عن المعنى نفسه، فاختر العبارة التي فيها تصوير أدبي أو تعبير مجازي واضح، ثم اقرأ أثر الصورة الفنية.', {
        build: function () {
          return MD.rhetoric.pretty.map(function (p, i) {
            return { q: 'قارن بين العبارتين، ثم اختر العبارة التي تتضمن تصويرًا أدبيًّا واضحًا:', options: [p[0], p[1]], answer: p[1], exp: 'العبارة المباشرة «' + p[0] + '» تخبرنا بالحدث فقط، أما «' + p[1] + '» فتجعلنا نتخيّله. ' + MD.rhetoric.prettyExp[i] };
          });
        } }) },
    { id: 'opposites', title: 'أضداد في عبارة', desc: 'حدّد الكلمتين المتضادتين بالنقر عليهما.', game: true,
      render: quiz('rhetoric', 'rh-opp', 'أضداد في عبارة', 'تظهر عبارة فيها كلمتان متضادتان. انقر الكلمتين ثم اضغط «تأكيد».', {
        build: function () { return shuffle(MD.rhetoric.opposites).map(function (o) { return { s: o[0], pair: o[1] }; }); },
        renderer: function (it, stage, api) {
          var sel = [], strip = function (w) { return w.replace(/[.؟!،]+$/, ''); };
          function is(tok, w) { tok = strip(tok); return tok === w || tok === 'و' + w; }
          stage.appendChild(h('p', { class: 'q-text sm', text: 'انقر الكلمتين المتضادتين في العبارة:' }));
          var row = h('div', { class: 'wordrow' }), ok = h('button', { class: 'btn', type: 'button', text: 'تأكيد', disabled: true });
          it.s.split(' ').forEach(function (w) {
            var b = h('button', { class: 'wordbtn', type: 'button', text: w });
            b.onclick = function () { var k = sel.indexOf(b); if (k >= 0) { sel.splice(k, 1); b.classList.remove('sel'); } else if (sel.length < 2) { sel.push(b); b.classList.add('sel'); } ok.disabled = sel.length !== 2; };
            row.appendChild(b);
          });
          ok.onclick = function () {
            var good = sel.every(function (b) { return it.pair.some(function (p) { return is(b.textContent, p); }); }) && !(is(sel[0].textContent, it.pair[0]) && is(sel[1].textContent, it.pair[0])) && !(is(sel[0].textContent, it.pair[1]) && is(sel[1].textContent, it.pair[1]));
            Array.prototype.forEach.call(row.children, function (c) { c.disabled = true; if (it.pair.some(function (p) { return is(c.textContent, p); })) c.classList.add('right'); else if (c.classList.contains('sel')) c.classList.add('wrong'); });
            ok.disabled = true;
            api.submit({ ok: good, chosen: sel.map(function (b) { return strip(b.textContent); }).join(' و '), answer: strip(it.pair[0]) + ' و ' + strip(it.pair[1]), exp: 'الكلمتان المتضادتان: ' + strip(it.pair[0]) + ' ≠ ' + strip(it.pair[1]) + '.', q: it.s, el: ok });
          };
          stage.appendChild(row); stage.appendChild(h('div', { class: 'btn-row' }, ok));
        } }) },
    { id: 'styles', title: 'رحلة الأساليب', desc: 'تعريفات الاستفهام والتعجب والأمر والنهي والنفي والنداء والتمني والترجي.', game: true,
      render: quiz('rhetoric', 'rh-styles', 'رحلة الأساليب', 'اقرأ تعريفات الأساليب الثمانية، ثم حدّد أسلوب كل جملة.', {
        pre: function () { return h('div', { class: 'grid cards-4 compact' }, MD.rhetoric.styles.map(function (s) { return h('div', { class: 'card sm-card' }, h('b', { text: s.t }), h('p', { text: s.d })); })); },
        build: function () {
          var names = MD.rhetoric.styles.map(function (s) { return s.t.replace('التمني', 'تمنٍّ').replace('الترجي', 'ترجٍّ').replace('الاستفهام', 'استفهام').replace('التعجب', 'تعجب').replace('الأمر', 'أمر').replace('النهي', 'نهي').replace('النفي', 'نفي').replace('النداء', 'نداء'); });
          return sample(MD.rhetoric.stylesQuiz, 10).map(function (r) {
            return { q: 'ما أسلوب الجملة: ' + r[0], options: [r[1]].concat(sample(names.filter(function (x) { return x !== r[1]; }), 3)), answer: r[1], exp: MD.rhetoric.stylesExp[r[1]] };
          });
        } }) }
  ];

  /* ======================= مرفأ الحروف ======================= */
  var VMEAN = {}; MD.letters.vowels.forEach(function (r) { r[1].forEach(function (w) { VMEAN[w[0]] = w[1]; }); });
  S.letters = [
    { id: 'vowels', title: 'حركة تغيّر المعنى', desc: 'غيّر حركات الكلمة وشاهد كيف يتغير معناها.', game: true, render: function (box) {
      head(box, 'حركة تغيّر المعنى', 'اختر التشكيل تحت كل كلمة لترى معناها، ثم اختبر نفسك في نشاط التطبيق.');
      var g = h('div', { class: 'grid cards-3' });
      MD.letters.vowels.forEach(function (r) {
        var out = h('p', { class: 'vw-out muted', text: 'اختر تشكيلًا' }), big = h('div', { class: 'vw-word', text: r[0] });
        var row = h('div', { class: 'vw-btns' });
        r[1].forEach(function (w) { var b = h('button', { class: 'chip', type: 'button', text: w[0], onclick: function () { Array.prototype.forEach.call(row.children, function (c) { c.classList.remove('on'); }); b.classList.add('on'); big.textContent = w[0]; out.textContent = 'المعنى: ' + w[1]; out.classList.remove('muted'); } }); row.appendChild(b); });
        g.appendChild(h('div', { class: 'card vw' }, big, row, out));
      });
      box.appendChild(g);
      box.appendChild(h('div', { class: 'btn-row center' }, h('button', { class: 'btn', type: 'button', text: 'ابدأ نشاط التطبيق', onclick: function () {
        Round.run(box, { game: 'vowels', title: 'حركة تغيّر المعنى: تطبيق', port: 'letters', need: null, level: 1, back: pHref('letters'), others: pHref('letters'), renderer: Round.mcq,
          build: function () { return shuffle(MD.letters.vowelsQ).map(function (r) { return { q: r[0], options: r[1].split('|'), answer: r[2], exp: '«' + r[2] + '» تعني: ' + VMEAN[r[2]] + '. الحركة هنا هي التي حدّدت المعنى.' }; }); } });
      } })));
    } },
    { id: 'arrange', title: 'رتّب الحروف', desc: 'رتّب الحروف المبعثرة في بطاقات ذهبية لتكوّن الكلمة.', game: true,
      render: quiz('letters', 'lt-arrange', 'رتّب الحروف', 'تظهر الحروف في بطاقات ذهبية مبعثرة. اضغطها بالترتيب لتكوين الكلمة التي يدل عليها التلميح (عشر كلمات في الجولة).', {
        build: function () { return sample(MD.letters.arrange, 10).map(function (r) { return { prompt: 'رتّب الحروف لتكوين كلمة', hint: r[1], tiles: r[0].split(''), answer: r[0], word: r[0] }; }); },
        renderer: function (it, stage, api) { Round.tiles({ prompt: it.prompt, hint: it.hint, tiles: it.tiles, joiner: '', check: function (g) { return g.join('') === it.word; }, answerText: it.word, exp: 'الكلمة الصحيحة: «' + it.word + '» (' + it.hint + ').' }, stage, api); } }) },
    { id: 'missing', title: 'الحرف المفقود', desc: 'أكمل الكلمة الناقصة بالحرف المناسب.', game: true,
      render: quiz('letters', 'lt-missing', 'الحرف المفقود', 'تظهر كلمة ناقصة مع تلميح. اختر الحرف الذي يكملها.', {
        build: function () {
          return sample(MD.letters.missing.map(function (r, i) { return { r: r, full: MD.letters.missingFull[i] }; }), 10).map(function (x) {
            return { q: 'أكمل الكلمة. التلميح: ' + x.r[4], options: x.r[2].split('|'), answer: x.r[3], exp: 'الكلمة كاملة: «' + x.full + '».', blank: [x.r[0], x.r[1]] };
          });
        },
        renderer: function (it, stage, api) {
          var bw = h('div', { class: 'blank-word', 'aria-label': 'كلمة ناقصة' }, h('span', { text: it.blank[0] }), h('span', { class: 'gap', text: '؟' }), h('span', { text: it.blank[1] }));
          Round.mcq(it, stage, api, bw);
        } }) },
    { id: 'i3rab', title: 'رحلة الإعراب', desc: 'حدّد الكلمة التي تؤدي وظيفة نحوية معيّنة. ثمانٍ من عشر تمنحك الختم.', game: true,
      render: quiz('letters', 'lt-i3rab', 'رحلة الإعراب', 'تظهر الجملة في بطاقات منفصلة لكلماتها، ويُطلب منك تحديد كلمة تؤدي وظيفة نحوية معيّنة. ثماني إجابات صحيحة من عشر تمنحك ختم مرفأ الحروف.', {
        need: 8, build: function () { return sample(MD.letters.i3rab, 10); },
        renderer: function (it, stage, api) {
          if (it.marks) Round.mcq({ q: 'جملة: ' + it.s + '\n' + it.ask + '؟', options: it.marks, answer: it.ans, exp: it.exp }, stage, api);
          else Round.words({ s: it.s, ask: 'حدّد: ' + it.ask, target: it.ans, exp: 'الإجابة: «' + it.ans + '». ' + it.exp }, stage, api);
        } }) },
    { id: 'hamza', title: 'تحدّي الهمزات', desc: 'درس قصير ثم عشرة أسئلة في كتابة الهمزة. ثمانٍ تمنحك الختم.', game: true,
      render: quiz('letters', 'lt-hamza', 'تحدّي الهمزات', 'اقرأ الدرس القصير أدناه، ثم ابدأ التحدي: ثماني إجابات صحيحة من عشر تمنحك ختم مرفأ الحروف.', {
        need: 8, pre: function () { return h('div', { class: 'lesson' }, MD.letters.hamzaLesson.map(function (l) { return h('div', { class: 'card sm-card' }, h('b', { text: l.t }), h('p', { text: l.d })); })); },
        build: function () { return sample(MD.letters.hamza, 10); } }) },
    { id: 'sentences', title: 'رتّب الجملة', desc: 'رتّب الكلمات المبعثرة لتكوين جملة صحيحة.', game: true,
      render: quiz('letters', 'lt-sent', 'رتّب الجملة', 'تظهر كلمات مبعثرة مع تلميح بنوع الجملة. اضغط الكلمات بالترتيب الصحيح.', {
        build: function () { return sample(MD.letters.sentences, 10); },
        renderer: function (it, stage, api) { var t = it.words.join(' '); Round.tiles({ prompt: 'رتّب الكلمات لتكوين جملة صحيحة', hint: it.hint, tiles: it.words, joiner: ' ', check: function (g) { return g.join(' ') === t; }, answerText: t, exp: 'الجملة الصحيحة: «' + t + '».' }, stage, api); } }) }
  ];

  /* ======================= مرفأ الاكتشاف ======================= */
  S.discovery = [
    { id: 'world', title: 'العربية حول العالم', desc: 'خريطة عالمية بمناطق تفاعلية وأمثلة على أثر العربية.', render: function (box) {
      head(box, 'العربية حول العالم', 'اضغط العلامات على الخريطة (أو الأزرار أسفلها) لتعرف أثر العربية في كل منطقة.');
      var W = window.WORLD_MAP, R = MD.discovery.regions;
      var svg = '<svg viewBox="0 20 ' + W.w + ' 400" class="world" role="img" aria-label="خريطة العالم وعليها ست مناطق تفاعلية"><rect x="0" y="20" width="' + W.w + '" height="400" class="sea"/><path d="' + W.d + '" class="land"/>';
      var wrap = h('div', { class: 'card world-wrap' }); wrap.innerHTML = svg + '</svg>';
      var detail = h('div', { class: 'card mm-detail' }, h('p', { class: 'muted', text: 'اختر منطقة لتظهر معلوماتها هنا.' }));
      var markers = [], chips = h('div', { class: 'chips-row' });
      var svgEl = wrap.firstChild;
      R.forEach(function (r, i) {
        var p = W.pts[r.id], g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'mk'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', r.t);
        g.innerHTML = '<circle class="pulse" cx="' + p[0] + '" cy="' + p[1] + '" r="14"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="11"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle">' + (i + 1) + '</text>';
        var chip = h('button', { class: 'chip', type: 'button', text: (i + 1) + '. ' + r.t });
        function pick() {
          markers.forEach(function (m) { m.classList.remove('on'); }); g.classList.add('on'); Array.prototype.forEach.call(chips.children, function (c) { c.classList.remove('on'); }); chip.classList.add('on');
          clear(detail); detail.classList.remove('pop'); void detail.offsetWidth; detail.classList.add('pop');
          detail.appendChild(h('h3', { text: r.t })); detail.appendChild(h('p', { text: r.d }));
          detail.appendChild(h('p', {}, 'أمثلة: ', r.ex.map(function (e) { return h('span', { class: 'tag', text: e }); })));
        }
        g.addEventListener('click', pick); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        chip.onclick = pick; markers.push(g); svgEl.appendChild(g); chips.appendChild(chip);
      });
      box.appendChild(wrap); box.appendChild(chips); box.appendChild(detail);
      box.appendChild(h('p', { class: 'muted note', text: 'الخريطة تعليمية مبسطة لمواقع المناطق، وتبيّن العلامات أمثلة على الأثر التاريخي والثقافي للعربية.' }));
    } },
    { id: 'words', title: 'كلمات عبرت البحار', desc: 'عشرون كلمة ذات صلة بالعربية في لغات أخرى، ثم لعبة مطابقة.', game: true, render: function (box) {
      head(box, 'كلمات عبرت البحار', 'ليست كل كلمة انتقلت مباشرة: بعضها عبر لغات وسيطة، وبعضها كانت العربية فيه وسيطًا.');
      var g = h('div', { class: 'grid cards-2' });
      MD.discovery.words.forEach(function (w) {
        g.appendChild(h('article', { class: 'card word-card' }, h('div', { class: 'wc-top' }, h('span', { class: 'ar-big', text: w.ar }), h('span', { class: 'arrow', 'aria-hidden': 'true', text: '←' }), h('span', { class: 'fo', dir: 'ltr', text: w.fo })),
          h('p', { class: 'muted', text: 'اللغة: ' + w.lang }), h('p', { text: w.path }), h('span', { class: 'tag ' + w.kind, text: w.kind === 'direct' ? 'انتقال مباشر غالبًا' : 'عبر لغات وسيطة / العربية وسيط' })));
      });
      box.appendChild(g);
      box.appendChild(h('div', { class: 'btn-row center' }, h('button', { class: 'btn', type: 'button', text: 'ابدأ لعبة المطابقة', onclick: function () {
        Round.run(box, { game: 'ds-words', title: 'مطابقة الكلمات العربية بنظيراتها', port: 'discovery', need: null, level: 1, back: pHref('discovery'), others: pHref('discovery'), renderer: Round.mcq,
          build: function () { var all = MD.discovery.words.map(function (w) { return w.fo; }); return sample(MD.discovery.words, 10).map(function (w) { return { q: 'ما الكلمة المقابلة لـ«' + w.ar + '» في ' + w.lang + '؟', options: [w.fo].concat(sample(all.filter(function (x) { return x !== w.fo; }), 2)), answer: w.fo, exp: w.path }; }); } });
      } })));
    } },
    { id: 'oddities', title: 'غرائب العربية', desc: 'عشرون ظاهرة لغوية صحيحة وممتعة.', render: function (box) {
      head(box, 'غرائب العربية', 'عشرون بطاقة عن ظواهر لغوية ممتعة.');
      var g = h('div', { class: 'grid cards-3' }); MD.discovery.oddities.forEach(function (t, i) { g.appendChild(h('div', { class: 'card odd' }, h('span', { class: 'num', text: String(i + 1) }), h('p', { text: t }))); }); box.appendChild(g);
    } },
    { id: 'roots', title: 'أسرار الكلمات', desc: 'جذر في الوسط تتفرع منه الكلمات المشتقة.', render: function (box) {
      head(box, 'أسرار الكلمات', 'اختر جذرًا لتظهر كلماته المشتقة تدريجيًّا.');
      var chips = h('div', { class: 'chips-row' }), stage = h('div', { class: 'card root-stage' }); var timers = [];
      MD.onLeave(function () { timers.forEach(clearTimeout); });
      MD.discovery.rootTree.forEach(function (r, i) {
        var c = h('button', { class: 'chip', type: 'button', text: r[0].split('').join(' ') });
        c.onclick = function () {
          timers.forEach(clearTimeout); timers = []; Array.prototype.forEach.call(chips.children, function (x) { x.classList.remove('on'); }); c.classList.add('on'); clear(stage);
          var core = h('div', { class: 'root-core', text: r[0].split('').join(' ') }), ring = h('div', { class: 'root-ring' });
          stage.appendChild(core); stage.appendChild(ring);
          r[1].forEach(function (w, k) { timers.push(setTimeout(function () { ring.appendChild(h('span', { class: 'root-word pop', text: w })); }, MD.reduceMotion ? 0 : k * 350)); });
        };
        chips.appendChild(c); if (i === 0) setTimeout(function () { c.click(); }, 0);
      });
      box.appendChild(chips); box.appendChild(stage);
    } },
    { id: 'meanings', title: 'الكلمة ومعانيها', desc: 'كلمة واحدة بمعانٍ تختلف بالسياق. ثمانٍ من عشر تمنحك الختم.', game: true,
      render: quiz('discovery', 'ds-meanings', 'الكلمة ومعانيها', 'تظهر جملة فيها كلمة متعددة المعاني، فاختر المعنى المقصود بحسب السياق. ثماني إجابات صحيحة من عشر تمنحك ختم مرفأ الاكتشاف.', {
        need: 8,
        pre: function () {
          var by = {}; MD.discovery.meanings.forEach(function (m) { (by[m.word] = by[m.word] || []).push(m); });
          return h('details', { class: 'card ref' }, h('summary', { text: 'استعرض الكلمات ومعانيها قبل البدء' }), Object.keys(by).map(function (w) {
            return h('div', { class: 'ref-word' }, h('b', { text: w }), h('ul', { class: 'plain' }, by[w].map(function (m) { return h('li', {}, arText(m.s), ' ← ', h('em', { text: m.m })); })));
          }));
        },
        build: function () {
          var all = MD.discovery.meanings;
          return sample(all, 10).map(function (m) {
            var same = all.filter(function (x) { return x.word === m.word && x.m !== m.m; }).map(function (x) { return x.m; });
            var others = distract(m.m, all.filter(function (x) { return x.word !== m.word; }).map(function (x) { return x.m; }), 3);
            var opts = [m.m].concat(same.slice(0, 2));
            others.forEach(function (o) { if (opts.length < 3) opts.push(o); });
            return { q: 'ما المعنى المقصود بكلمة «' + m.word + '» في الجملة: ' + m.s, options: opts, answer: m.m, exp: 'في هذه الجملة تعني «' + m.word + '»: ' + m.m + '.' };
          });
        } }) },
    { id: 'lexicon', title: 'كنوز المعجم', desc: 'عشرون مفردة مع معناها ومثال، ثم اختبار. ثمانٍ من عشر تمنحك الختم.', game: true,
      render: quiz('discovery', 'ds-lexicon', 'كنوز المعجم', 'تصفّح مفردات المعجم أدناه، ثم اختر معنى كل مفردة. ثماني إجابات صحيحة من عشر تمنحك ختم مرفأ الاكتشاف.', {
        need: 8,
        pre: function () { return h('div', { class: 'grid cards-4 compact' }, MD.discovery.lexicon.map(function (l) { return h('div', { class: 'card sm-card' }, h('b', { class: 'ar-big', text: l.word }), h('p', { text: l.m }), h('p', { class: 'muted' }, arText(l.ex))); })); },
        build: function () {
          var all = MD.discovery.lexicon.map(function (l) { return l.m; });
          return sample(MD.discovery.lexicon, 10).map(function (l) {
            return { q: 'ما معنى «' + l.word + '»؟', options: [l.m].concat(distract(l.m, all, 2)), answer: l.m, exp: l.word + ': ' + l.m + '. مثال: ' + l.ex };
          });
        } }) }
  ];

  /* ======================= مرفأ الأدب ======================= */
  var PORT_LIT = '#/port/literature';
  S.literature = [
    { id: 'diwan', title: 'ديوان الضاد', desc: 'مختارات من قصيدة حافظ إبراهيم عن اللغة العربية مع شرح المعاني.', render: function (box) {
      head(box, 'ديوان الضاد', 'مختارات من قصيدة «اللغة العربية تنعى حظها بين أهلها» لحافظ إبراهيم.');
      var c = h('div', { class: 'card poem' });
      MD.literature.diwan.forEach(function (v) { c.appendChild(h('div', { class: 'verse' }, h('span', { class: 'sadr', text: v[0] }), h('span', { class: 'ajz', text: v[1] }))); });
      box.appendChild(c);
      box.appendChild(h('div', { class: 'card' }, h('h3', { text: 'شرح المعاني' }), h('ul', { class: 'plain' }, MD.literature.diwanGloss.map(function (g) { return h('li', {}, h('b', { text: g[0] + ': ' }), g[1]); }), h('li', { text: MD.literature.diwanNote }))));
    } },
    { id: 'figures', title: 'أعلام الأدب', desc: 'اثنتا عشرة بطاقة تعريفية بأعلام الشعر واللغة.', render: function (box) {
      head(box, 'أعلام الأدب', 'تعريف موجز بأعلام الأدب واللغة. (الرمز المعروض كتاب لا صورة تاريخية.)');
      var g = h('div', { class: 'grid cards-3' });
      MD.literature.figures.forEach(function (f) { g.appendChild(h('article', { class: 'card person' }, h('span', { class: 'book-ico', 'aria-hidden': 'true', html: '<svg viewBox="0 0 40 40"><path d="M6 9c5-2 10-2 14 1v24c-4-3-9-3-14-1zM34 9c-5-2-10-2-14 1v24c4-3 9-3 14-1z" fill="#287B80" stroke="#C5A363" stroke-width="2"/></svg>' }), h('h3', { text: f[0] }), h('p', { text: f[1] }))); });
      box.appendChild(g);
    } },
    { id: 'complete', title: 'أكمل البيت الشعري', desc: 'اختر العجز المناسب للصدر. ثمانٍ من عشر تمنحك الختم.', game: true,
      render: quiz('literature', 'lit-complete', 'أكمل البيت الشعري', 'يظهر صدر البيت، فاختر عجزه الصحيح. ثماني إجابات صحيحة من عشر تمنحك ختم مرفأ الأدب.', {
        need: 8, build: function () {
          var all = MD.literature.verses.map(function (v) { return v.ajz; });
          return sample(MD.literature.verses, 10).map(function (v) { return { q: v.sadr + ' …', options: [v.ajz].concat(sample(all.filter(function (a) { return a !== v.ajz; }), 2)), answer: v.ajz, exp: 'البيت لـ' + v.poet + ': «' + v.sadr + ' ' + v.ajz + '».' }; });
        } }) },
    { id: 'who', title: 'من القائل؟', desc: 'اختر الشاعر صاحب البيت. ثمانٍ من عشر تمنحك الختم.', game: true,
      render: quiz('literature', 'lit-who', 'من القائل؟', 'يظهر بيت شعري، فاختر قائله. ثماني إجابات صحيحة من عشر تمنحك ختم مرفأ الأدب.', {
        need: 8, build: function () {
          return shuffle(MD.literature.whoSaid).map(function (w) { return { q: 'من قائل: «' + w[0] + '»؟', options: [w[1]].concat(sample(MD.literature.poets.filter(function (p) { return p !== w[1]; }), 2)), answer: w[1], exp: 'البيت من شعر ' + w[1] + '.' }; });
        } }) },
    { id: 'proverbs', title: 'حكاية مثل', desc: 'عشرون مثلًا وقولًا حكميًّا مع شرحها، ثم نشاط المواقف.', game: true, render: function (box) {
      head(box, 'حكاية مثل', 'أمثال وأقوال حكمية شائعة مع معانيها.');
      var g = h('div', { class: 'grid cards-2' });
      MD.literature.proverbs.forEach(function (p, i) { g.appendChild(h('div', { class: 'card prov' }, h('span', { class: 'num', text: String(i + 1) }), h('p', { class: 'prov-t' }, arText(p[0], 'ar-ex big')), h('p', { class: 'muted', text: 'معناه: ' + p[1] }))); });
      box.appendChild(g);
      box.appendChild(h('div', { class: 'btn-row center' }, h('button', { class: 'btn', type: 'button', text: 'ابدأ نشاط المواقف', onclick: function () {
        Round.run(box, { game: 'lit-prov', title: 'ما المثل المناسب للموقف؟', port: 'literature', need: null, level: 1, back: PORT_LIT, others: PORT_LIT, renderer: Round.mcq,
          build: function () { var all = MD.literature.proverbs.map(function (p) { return p[0]; }); return shuffle(MD.literature.situations).map(function (s) { return { q: 'الموقف: ' + s[0] + ' — اختر المثل المناسب.', options: [s[1]].concat(sample(all.filter(function (a) { return a !== s[1]; }), 2)), answer: s[1], exp: 'يناسب الموقف المثل «' + s[1] + '».' }; }); } });
      } })));
    } },
    { id: 'prose', title: 'من روائع الأدب', desc: 'عشر قطع نثرية قصيرة كُتبت للمنصة، لكل منها سؤال فهم.', game: true, render: function (box) {
      head(box, 'من روائع الأدب', 'قطع نثرية قصيرة أصلية كُتبت خصيصًا لهذه المنصة (وليست منسوبة إلى أدباء تاريخيين). اقرأ، ثم أجب عن سؤال الفهم.');
      var total = MD.literature.prose.length, got = 0, count = 0, sum = h('p', { class: 'pill gold', text: 'الإجابات الصحيحة: 0 / ' + total });
      box.appendChild(sum);
      MD.literature.prose.forEach(function (p, i) {
        var opts = shuffle([p[3]].concat(p[4])), list = h('div', { class: 'opts' }), fb = h('p', { class: 'feedback hidden' });
        opts.forEach(function (o) {
          var b = h('button', { class: 'opt', type: 'button', text: o });
          b.onclick = function () {
            if (list.dataset.done) return; list.dataset.done = '1'; var ok = o === p[3];
            Array.prototype.forEach.call(list.children, function (c) { c.disabled = true; if (c.textContent === p[3]) c.classList.add('right'); }); if (!ok) b.classList.add('wrong');
            var pts = MD.Core.award(ok, 1, b); count++; if (ok) got++;
            fb.className = 'feedback pop ' + (ok ? 'ok' : 'bad'); fb.textContent = ok ? MD.Core.praise() + ' +' + pts : 'الإجابة الصحيحة هي: ' + p[3];
            sum.textContent = 'الإجابات الصحيحة: ' + got + ' / ' + total; if (count === total) Store.gameDone('prose', 'من روائع الأدب');
          };
          list.appendChild(b);
        });
        box.appendChild(h('article', { class: 'card prose-card' }, h('span', { class: 'num', text: String(i + 1) }), h('h3', { text: p[0] }), h('blockquote', { class: 'prose-text', text: '«' + p[1] + '»' }), h('p', { class: 'q-text sm', text: p[2] }), list, fb));
      });
    } }
  ];
})(window.MD);
