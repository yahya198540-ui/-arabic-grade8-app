/* التوجيه والعروض الرئيسية */
(function (MD) {
  'use strict';
  var h = MD.ui.h, clear = MD.ui.clear, Store = MD.Store;
  var app, V = MD.views = MD.views || {};

  function portById(id) { return MD.PORTS.filter(function (p) { return p.id === id; })[0]; }
  function img(src, alt, o) { return h('img', Object.assign({ src: 'assets/images/' + src, alt: alt, decoding: 'async' }, o || {})); }
  function dateAr(d) { var M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']; return d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear() + 'م'; }
  MD.dateAr = dateAr;
  function rank() { var n = Store.sealCount(); return n >= 5 ? 'الربّان' : n >= 2 ? 'البحّار' : 'المستكشف'; }
  MD.rank = rank;

  /* ---------- شريط الإحصاءات ---------- */
  function refreshBar() {
    var s = Store.get(), n = Store.sealCount();
    var p = document.getElementById('pts-num'); if (p) p.textContent = s.points;
    var c = document.getElementById('ports-num'); if (c) c.textContent = n + ' / 6';
    var b = document.getElementById('tb-bar'); if (b) b.style.width = (n / 6 * 100) + '%';
    var sb = document.getElementById('snd-btn'); if (sb) { sb.setAttribute('aria-pressed', String(!!s.sound)); sb.classList.toggle('on', !!s.sound); sb.querySelector('span').textContent = s.sound ? 'الصوت: يعمل' : 'الصوت: مغلق'; }
  }
  window.addEventListener('md:update', refreshBar);

  /* ---------- نافذة تأكيد ---------- */
  function confirmBox(msg, yes) {
    var ov = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'card modal-box pop' }, h('p', { text: msg }), h('div', { class: 'btn-row center' },
        h('button', { class: 'btn danger', type: 'button', text: 'نعم، أعد الضبط', onclick: function () { ov.remove(); yes(); } }),
        h('button', { class: 'btn ghost', type: 'button', text: 'إلغاء', onclick: function () { ov.remove(); } }))));
    document.body.appendChild(ov); ov.querySelector('.ghost').focus();
  }

  /* ---------- الرئيسية (الصفحة الافتتاحية) ---------- */
  V.home = function () {
    var box = h('div', { class: 'home' });
    var hero = h('section', { class: 'hero' },
      h('div', { class: 'hero-img-wrap' }, img('hero.webp', 'لوحة مرافئ الضاد: سفينة شراعية عُمانية تبحر قرب قلعة ونخيل، وفي المقدمة كتب وريشة ومحبرة وحروف عربية ذهبية على الأمواج', { fetchpriority: 'high', width: 1672, height: 941, class: 'hero-img' })),
      h('div', { class: 'hero-panel card' },
        img('logo.webp', 'شعار مرافئ الضاد: سفينة عُمانية وحرف الضاد', { class: 'hero-logo rock', width: 1254, height: 1254 }),
        h('div', { class: 'hero-copy' },
          h('p', { class: 'welcome', text: 'مرحبًا بك في مرافئ الضاد، رحلة معرفية نبحر فيها بين جمال اللغة العربية وأسرارها، ونكتشف كنوز حروفها وكلماتها، ونخوض تحديات ممتعة تجمع بين المعرفة والإبداع.' }),
          h('ul', { class: 'meta-chips', 'aria-label': 'بيانات المناسبة' }, h('li', { text: 'بمناسبة اليوم العالمي للغة العربية' }), h('li', { text: '18 ديسمبر 2026م' }), h('li', { text: 'مدرسة حافظ بن سيف للبنين (5–9)' })),
          h('p', { class: 'motto', text: 'أبحر في لغتك، واكتشف كنوزها.' }),
          h('div', { class: 'btn-row' },
            h('button', { class: 'btn big', type: 'button', id: 'start-btn', text: 'ابدأ الإبحار', onclick: function () { app.classList.add('sail-out'); setTimeout(function () { location.hash = '#/map'; }, MD.reduceMotion ? 0 : 420); } }),
            h('button', { class: 'btn teal big', type: 'button', text: 'استكشف المرافئ', onclick: function () { var t = document.getElementById('ports-strip'); t && t.scrollIntoView({ behavior: MD.reduceMotion ? 'auto' : 'smooth' }); } })))),
      h('div', { class: 'waves', 'aria-hidden': 'true', html: waveSVG() }));
    box.appendChild(hero);
    box.appendChild(h('h2', { class: 'sec-title', id: 'ports-strip', text: 'المرافئ الستة' }));
    box.appendChild(portCards());
    return box;
  };
  function waveSVG() {
    var w = '<svg class="wv w1" viewBox="0 0 1200 80" preserveAspectRatio="none"><path d="M0 40 Q150 0 300 40 T600 40 T900 40 T1200 40 V80 H0Z" fill="#287B80" opacity=".55"/><path d="M0 40 Q150 0 300 40 T600 40 T900 40 T1200 40" fill="none" stroke="#E9CE94" stroke-width="2" opacity=".8"/></svg>';
    w += '<svg class="wv w2" viewBox="0 0 1200 80" preserveAspectRatio="none"><path d="M0 48 Q150 10 300 48 T600 48 T900 48 T1200 48 V80 H0Z" fill="#174C50" opacity=".85"/></svg>';
    w += '<svg class="dhow" viewBox="0 0 120 90"><path d="M8 60h104l-14 20H24z" fill="#C5A363" stroke="#174C50" stroke-width="2"/><path d="M58 8v52M58 10 100 56H58z" fill="#F8F3E7" stroke="#C5A363" stroke-width="2"/><path d="M58 8h14v9H58z" fill="#C0392B"/></svg>';
    return w;
  }
  function portCards() {
    var g = h('div', { class: 'grid ports-grid' });
    MD.PORTS.forEach(function (p) {
      var done = Store.hasSeal(p.id);
      g.appendChild(h('a', { class: 'card port-card' + (done ? ' done' : ''), href: '#/port/' + p.id },
        img(p.img, 'أيقونة ' + p.short, { loading: 'lazy', width: 1254, height: 1254 }),
        h('h3', { text: p.name }), h('p', { class: 'tag-line', text: p.tag }), h('p', { class: 'muted', text: p.desc }),
        h('span', { class: 'btn small', text: 'ادخل المرفأ' }), done ? h('span', { class: 'seal-badge', title: 'ختم الإنجاز', text: 'ختم ✓' }) : null));
    });
    return g;
  }

  /* ---------- خريطة المرافئ ---------- */
  V.map = function () {
    var box = h('div', { class: 'map-view' });
    box.appendChild(h('div', { class: 'sec-head' }, h('h1', { text: 'خريطة المرافئ' }), h('p', { class: 'lead', text: 'مرّر المؤشر على أي مرفأ أو اضغطه، ثم ادخله. على الهاتف استخدم البطاقات أسفل الخريطة.' })));
    var wrap = h('div', { class: 'map-wrap' }, img('ports-map.webp', 'خريطة بحرية تضم ستة مرافئ على جزر: المعرفة والتحديات والبيان والحروف والاكتشاف والأدب، وتتوسطها سفينة شراعية عُمانية', { width: 1672, height: 941, fetchpriority: 'high' }));
    var pop = h('div', { class: 'map-pop hidden', role: 'dialog', 'aria-label': 'بطاقة المرفأ' });
    var spots = [];
    MD.PORTS.forEach(function (p) {
      var b = h('button', { class: 'hotspot' + (Store.hasSeal(p.id) ? ' sealed' : ''), type: 'button', style: { left: p.pin.x + '%', top: p.pin.y + '%', minWidth: p.pin.w ? p.pin.w + '%' : null }, 'aria-haspopup': 'dialog', 'aria-label': p.short + ': ' + p.tag },
        h('span', { text: p.short }), Store.hasSeal(p.id) ? h('i', { class: 'mini-seal', 'aria-hidden': 'true', text: '✓' }) : null);
      function open() {
        spots.forEach(function (s) { s.classList.remove('on'); }); b.classList.add('on'); clear(pop); pop.classList.remove('hidden');
        pop.style.left = p.pin.x + '%'; pop.style.top = p.pin.y + '%'; pop.classList.toggle('below', p.pin.y < 45);
        pop.appendChild(h('h3', { text: p.name })); pop.appendChild(h('p', { text: p.tag })); pop.appendChild(h('p', { class: 'muted', text: p.desc }));
        if (Store.hasSeal(p.id)) pop.appendChild(h('span', { class: 'seal-badge static', text: 'ختم الإنجاز مكتسب' }));
        pop.appendChild(h('a', { class: 'btn small', href: '#/port/' + p.id, text: 'ادخل المرفأ' }));
      }
      b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) open(); });
      b.addEventListener('focus', open); b.addEventListener('click', open);
      spots.push(b); wrap.appendChild(b);
    });
    wrap.appendChild(pop);
    wrap.addEventListener('mouseleave', function () { if (window.matchMedia('(hover:hover)').matches) { pop.classList.add('hidden'); spots.forEach(function (s) { s.classList.remove('on'); }); } });
    box.appendChild(wrap);
    box.appendChild(h('h2', { class: 'sec-title', text: 'بطاقات المرافئ' }));
    box.appendChild(portCards());
    return box;
  };

  /* ---------- صفحة المرفأ ---------- */
  V.port = function (id) {
    var p = portById(id); if (!p) return V.notFound();
    var box = h('div', { class: 'port-view' });
    var done = Store.hasSeal(id);
    box.appendChild(h('header', { class: 'card port-head' }, img(p.img, 'أيقونة ' + p.short, { width: 1254, height: 1254 }),
      h('div', {}, h('h1', { text: p.name }), h('p', { class: 'tag-line', text: p.tag }), h('p', { class: 'muted', text: p.desc }),
        h('p', { class: 'seal-rule' }, h('b', { text: 'شرط الختم: ' }), p.seal), done ? h('span', { class: 'seal-badge static', text: 'ختم ' + p.short + ' مكتسب ✓' }) : h('span', { class: 'pill', text: 'لم تحصل على الختم بعد' }))));
    var g = h('div', { class: 'grid cards-3 sections' });
    MD.sections[id].forEach(function (s, i) {
      g.appendChild(h('a', { class: 'card sec-card', href: '#/port/' + id + '/' + s.id }, h('span', { class: 'num', text: String(i + 1) }), h('h3', { text: s.title }), h('p', { class: 'muted', text: s.desc }), s.game ? h('span', { class: 'tag', text: 'نشاط تفاعلي' }) : h('span', { class: 'tag soft', text: 'محتوى معرفي' })));
    });
    box.appendChild(h('h2', { class: 'sec-title', text: 'أقسام المرفأ' })); box.appendChild(g);
    box.appendChild(h('div', { class: 'btn-row center' }, h('a', { class: 'btn ghost', href: '#/map', text: 'العودة إلى الخريطة' })));
    return box;
  };
  V.section = function (id, sid) {
    var p = portById(id), s = p && MD.sections[id].filter(function (x) { return x.id === sid; })[0]; if (!s) return V.notFound();
    var box = h('div', { class: 'section-view' });
    box.appendChild(h('nav', { class: 'crumbs', 'aria-label': 'مسار التنقل' }, h('a', { href: '#/map', text: 'الخريطة' }), ' › ', h('a', { href: '#/port/' + id, text: p.short }), ' › ', h('span', { text: s.title })));
    var body = h('div', { class: 'sec-body' }); box.appendChild(body);
    s.render(body);
    return box;
  };

  /* ---------- جواز الإبحار ---------- */
  V.passport = function () {
    var st = Store.get(), n = Store.sealCount(), pct = Math.round(n / 6 * 100), box = h('div', { class: 'passport-view' });
    box.appendChild(h('div', { class: 'sec-head' }, h('h1', { text: 'جواز الإبحار' }), h('p', { class: 'lead', text: 'رحلتي في مرافئ الضاد' })));
    var wrap = h('div', { class: 'passport' }, img('passport.webp', 'تصميم جواز الإبحار بإطار ذهبي وبترولي وست خانات دائرية للأختام', { width: 1448, height: 1086 }));
    var pos = [[74.6, 40.4], [50, 40.4], [25.4, 40.4], [74.6, 62.6], [50, 62.6], [25.4, 62.6]];
    MD.PORTS.forEach(function (p, i) {
      var got = Store.hasSeal(p.id), fresh = got && !st.seals[p.id].seen;
      var el = h('div', { class: 'stamp' + (got ? ' got' : '') + (fresh ? ' fresh' : ''), style: { left: pos[i][0] + '%', top: pos[i][1] + '%' }, role: 'img', 'aria-label': 'ختم ' + p.short + (got ? ' مكتسب' : ' لم يُكتسب بعد') },
        img(p.img, '', { 'aria-hidden': 'true', loading: 'lazy' }), h('span', { text: p.short }));
      wrap.appendChild(el); if (fresh) st.seals[p.id].seen = true;
    });
    if (n && Object.keys(st.seals).some(function (k) { return st.seals[k].seen; })) setTimeout(function () { Store.save(); }, 1500);
    wrap.appendChild(h('div', { class: 'pp-panel' },
      h('div', { class: 'pp-cell' }, h('small', { text: 'المرافئ المكتشفة' }), h('b', { text: n + ' / 6' })),
      h('div', { class: 'pp-cell wide' }, h('small', { text: 'التقدم' }), h('div', { class: 'bar' }, h('i', { style: { width: pct + '%' } })), h('b', { text: pct + '%' })),
      h('div', { class: 'pp-cell' }, h('small', { text: 'مستوى الإبحار' }), h('b', { text: rank() })),
      h('div', { class: 'pp-cell' }, h('small', { text: 'كنوز الضاد' }), h('b', { text: String(st.points) }))));
    box.appendChild(wrap);
    var info = h('div', { class: 'card pp-info' },
      h('p', {}, 'مستوى الإبحار يتدرج بحسب الأختام: المستكشف (ختم واحد أو أقل)، البحّار (من ختمين إلى أربعة)، الربّان (خمسة أختام فأكثر).'),
      n === 6 && st.finished ? h('p', { class: 'finish-date' }, 'تاريخ إتمام الرحلة: ', h('b', { text: dateAr(new Date(st.finished)) })) : null,
      n === 6 ? h('p', { class: 'seal-note', text: 'مبارك! لقد أتممت رحلتك في مرافئ الضاد، واكتشفت كنوز اللغة العربية.' }) : null,
      h('div', { class: 'btn-row center' },
        h('a', { class: 'btn', href: '#/map', text: 'تابع رحلتك' }),
        n === 6 ? h('a', { class: 'btn teal', href: '#/certificate', text: 'احصل على شهادتك' }) : h('button', { class: 'btn teal', type: 'button', disabled: true, 'aria-disabled': 'true', title: 'تُفعَّل بعد الحصول على الأختام الستة', text: 'احصل على شهادتك (بعد الأختام الستة)' })));
    box.appendChild(info);
    box.appendChild(h('h2', { class: 'sec-title', text: 'شروط الأختام' }));
    var ul = h('div', { class: 'grid cards-2' });
    MD.PORTS.forEach(function (p) { ul.appendChild(h('div', { class: 'card sm-card' }, h('b', { text: p.short + (Store.hasSeal(p.id) ? ' — مكتسب ✓' : '') }), h('p', { text: p.seal }))); });
    box.appendChild(ul);
    return box;
  };

  /* ---------- كنوزي ---------- */
  V.treasures = function () {
    var s = Store.get(), tot = s.stats.correct + s.stats.wrong, box = h('div', { class: 'treasures-view' });
    box.appendChild(h('div', { class: 'sec-head' }, h('h1', { text: 'كنوزي' }), h('p', { class: 'lead', text: 'إنجازاتك المحفوظة على هذا الجهاز، وكلها مرتبطة بنتائجك الفعلية.' })));
    var memNames = { syn: 'المترادفات', ant: 'الأضداد' };
    var mems = Object.keys(s.best.memory).map(function (k) { var m = k.slice(0, 3), l = +k.slice(3); var ms = s.best.memory[k], sec = Math.floor(ms / 1000); return memNames[m] + ' — ' + MD.LEVELS[l - 1].name + ': ' + Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); });
    function stat(l, v, cls) { return h('div', { class: 'card stat-card ' + (cls || '') }, h('b', { text: String(v) }), h('span', { text: l })); }
    box.appendChild(h('div', { class: 'grid cards-4' },
      stat('مجموع العملات الذهبية', s.points, 'coin'), stat('المرافئ المكتملة', Store.sealCount() + ' / 6'), stat('الألعاب المكتملة', s.gamesDone),
      stat('الإجابات الصحيحة', s.stats.correct), stat('الإجابات الخاطئة', s.stats.wrong), stat('نسبة صحة الإجابات', tot ? Math.round(s.stats.correct / tot * 100) + '%' : '—'),
      stat('أفضل نتيجة في تحدّي الستين ثانية', s.best.sixty ? s.best.sixty + ' إجابة صحيحة' : '—'), stat('آخر نشاط مكتمل', s.last ? s.last.label : '—')));
    box.appendChild(h('div', { class: 'card' }, h('h3', { text: 'أفضل وقت في ذاكرة الكلمات' }), mems.length ? h('ul', { class: 'plain' }, mems.map(function (m) { return h('li', { text: m }); })) : h('p', { class: 'muted', text: 'لم تُكمل لعبة الذاكرة بعد.' })));
    var seals = h('div', { class: 'seal-row' });
    MD.PORTS.forEach(function (p) { seals.appendChild(h('div', { class: 'mini-stamp' + (Store.hasSeal(p.id) ? ' got' : '') }, img(p.img, '', { 'aria-hidden': 'true', loading: 'lazy' }), h('span', { text: p.short }))); });
    box.appendChild(h('div', { class: 'card' }, h('h3', { text: 'الأختام المكتسبة' }), seals));
    return box;
  };

  /* ---------- عن المبادرة ---------- */
  V.about = function () {
    var box = h('div', { class: 'about-view' });
    box.appendChild(h('div', { class: 'card about-card' }, img('logo.webp', 'شعار مرافئ الضاد', { class: 'about-logo', width: 1254, height: 1254 }), h('div', {}, h('h1', { text: 'عن مرافئ الضاد' }),
      h('p', { text: 'مرافئ الضاد منصة تعليمية تفاعلية تقدّمها مدرسة حافظ بن سيف للبنين (5–9)، بمناسبة اليوم العالمي للغة العربية، الموافق 18 ديسمبر 2026م.' }),
      h('p', { text: 'تأخذ المنصة زائرها في رحلة معرفية عبر ستة مرافئ، تجمع بين المعرفة والبلاغة والأدب والمهارات اللغوية والألعاب التفاعلية، بأسلوب بصري مستوحى من البيئة البحرية والتراث العُماني.' }),
      h('p', { text: 'وتهدف إلى تعزيز ارتباط الطلبة باللغة العربية، وتنمية مهاراتهم اللغوية، وإثراء حصيلتهم المعرفية، وتشجيعهم على التعلم والاستكشاف.' }))));
    var goals = ['تعزيز مكانة اللغة العربية في نفوس الطلبة.', 'تنمية الحصيلة اللغوية.', 'تبسيط المفاهيم النحوية والإملائية والبلاغية.', 'تعزيز التعلم الذاتي.', 'توظيف التقنية في تعليم اللغة العربية.', 'توفير بيئة تعليمية تفاعلية جاذبة.', 'تشجيع القراءة والتذوق الأدبي.', 'الاحتفاء باللغة العربية بأسلوب معاصر.'];
    box.appendChild(h('div', { class: 'card' }, h('h2', { text: 'أهداف المبادرة' }), h('ul', { class: 'goals' }, goals.map(function (g) { return h('li', { text: g }); }))));
    return box;
  };

  /* ---------- الإعدادات ---------- */
  V.settings = function () {
    var box = h('div', { class: 'settings-view' }), s = Store.get();
    box.appendChild(h('div', { class: 'sec-head' }, h('h1', { text: 'الإعدادات' })));
    box.appendChild(h('div', { class: 'card notice', text: 'يُحفظ تقدمك على هذا الجهاز وفي هذا المتصفح فقط، وقد يُفقد عند حذف بيانات المتصفح أو استخدام جهاز آخر.' }));
    if (!Store.usable()) box.appendChild(h('div', { class: 'card notice warn', text: 'التخزين المحلي غير متاح في هذا المتصفح؛ يعمل الموقع بصورة طبيعية لكن لن يُحفظ تقدمك بعد إغلاق الصفحة.' }));
    box.appendChild(h('div', { class: 'card' }, h('h3', { text: 'الصوت' }), h('p', { class: 'muted', text: 'المؤثرات الصوتية اختيارية، وهي مغلقة افتراضيًّا.' }),
      h('button', { class: 'btn', type: 'button', text: s.sound ? 'إيقاف الصوت' : 'تشغيل الصوت', onclick: function () { MD.Sound.set(!Store.get().sound); route(); } })));
    box.appendChild(h('div', { class: 'card' }, h('h3', { text: 'مستوى الصعوبة المختار' }), MD.ui.levelPicker(null, null)));
    box.appendChild(h('div', { class: 'card' }, h('h3', { text: 'إعادة ضبط رحلتي' }), h('p', { class: 'muted', text: 'يحذف النقاط والأختام والنتائج المحفوظة على هذا الجهاز.' }),
      h('button', { class: 'btn danger', type: 'button', text: 'إعادة ضبط رحلتي', onclick: function () { confirmBox('هل أنت متأكد؟ سيتم حذف نقاطك وأختامك ونتائجك المحفوظة ولا يمكن التراجع.', function () { Store.reset(); MD.ui.toast('أُعيد ضبط رحلتك.'); route(); }); } })));
    return box;
  };
  V.notFound = function () { return h('div', { class: 'card shell' }, h('h2', { text: 'لم نعثر على هذه الصفحة' }), h('a', { class: 'btn', href: '#/', text: 'العودة إلى الرئيسية' })); };

  /* ---------- التوجيه ---------- */
  var TITLES = { '': 'الرئيسية', map: 'خريطة المرافئ', passport: 'جواز الإبحار', treasures: 'كنوزي', certificate: 'الشهادة', about: 'عن المبادرة', settings: 'الإعدادات' };
  function route() {
    MD.runCleanups();
    var parts = (location.hash.replace(/^#\/?/, '') || '').split('/'), r = parts[0], view;
    app.classList.remove('sail-out');
    if (r === 'port' && parts[2]) view = V.section(parts[1], parts[2]);
    else if (r === 'port') view = V.port(parts[1]);
    else if (V[r] && ['home', 'section', 'port', 'notFound'].indexOf(r) < 0) view = V[r]();
    else if (r === '') view = V.home();
    else view = V.notFound();
    clear(app); app.appendChild(view);
    var pp = r === 'port' && portById(parts[1]); document.title = (pp ? pp.short : TITLES[r] || 'مرافئ الضاد') + ' — مرافئ الضاد';
    document.querySelectorAll('.tb-nav a').forEach(function (a) { var t = a.getAttribute('data-r'); a.classList.toggle('on', t === r || (t === 'map' && r === 'port')); });
    window.scrollTo(0, 0); refreshBar();
  }

  document.addEventListener('DOMContentLoaded', function () {
    app = document.getElementById('app');
    document.getElementById('snd-btn').addEventListener('click', function () { MD.Sound.set(!Store.get().sound); });
    window.addEventListener('hashchange', route);
    if (!Store.usable()) MD.ui.toast('التخزين المحلي غير متاح؛ لن يُحفظ تقدمك بعد إغلاق الصفحة.');
    if (Store.get().sound) { var once = function () { MD.Sound.ambient(true); document.removeEventListener('click', once); }; document.addEventListener('click', once); }
    route();
  });
  MD.route = route;
})(window.MD);
