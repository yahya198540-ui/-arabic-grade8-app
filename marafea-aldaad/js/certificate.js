/* الشهادة الإلكترونية: تعمل محليًّا، بلا خادم ولا رمز توثيق */
(function (MD) {
  'use strict';
  var h = MD.ui.h, clear = MD.ui.clear, Store = MD.Store;
  MD.views = MD.views || {};
  var draft = { name: '', grade: '', cat: 'طالب' };

  function corner(cls) {
    return h('span', { class: 'corner ' + cls, 'aria-hidden': 'true', html: '<svg viewBox="0 0 80 80"><path d="M2 2h76v6H8v70H2z" fill="#C5A363"/><path d="M12 12h50v3H15v47h-3z" fill="#287B80"/><g transform="translate(34 34)"><path d="M0-14 4-4 14 0 4 4 0 14-4 4-14 0-4-4z" fill="#174C50" stroke="#C5A363" stroke-width="1.5"/><circle r="3" fill="#E9CE94"/></g></svg>' });
  }
  function logo(src, alt, cls) {
    return h('div', { class: 'c-logo ' + cls }, h('img', { src: 'assets/images/' + src, alt: alt, onerror: function () { this.parentNode.classList.add('missing'); this.remove(); } }));
  }

  function build(d) {
    var today = MD.dateAr(new Date());
    var c = h('div', { class: 'cert', id: 'cert' },
      h('div', { class: 'cert-frame' }, corner('tr'), corner('tl'), corner('br'), corner('bl'),
        h('div', { class: 'cert-top' }, logo('ministry-logo.png', 'شعار وزارة التعليم', 'right'), h('img', { class: 'c-main-logo', src: 'assets/images/logo.webp', alt: 'شعار مرافئ الضاد' }), logo('school-logo.png', 'شعار المدرسة', 'left')),
        h('p', { class: 'c-school', text: 'مدرسة حافظ بن سيف للبنين (5–9)' }),
        h('h2', { class: 'c-title', text: 'شَهَادَةُ إِتْمَامِ رِحْلَةٍ مَعْرِفِيَّةٍ' }),
        h('p', { class: 'c-brand', text: 'مَرَافِئُ الضَّادِ' }),
        h('p', { class: 'c-grant', text: 'تُمنح هذه الشهادة إلى:' }),
        h('p', { class: 'c-name', text: d.name }),
        (d.grade || d.cat) ? h('p', { class: 'c-sub', text: [d.cat ? 'الفئة: ' + d.cat : '', d.grade ? 'الصف: ' + d.grade : ''].filter(Boolean).join('  —  ') }) : null,
        h('p', { class: 'c-text', text: 'لإتمام الرحلة المعرفية والتفاعلية في منصة «مرافئ الضاد»، واجتياز أنشطتها التعليمية، بمناسبة اليوم العالمي للغة العربية، متمنين للمشارك دوام التوفيق ومزيدًا من المعرفة والإبداع.' }),
        h('div', { class: 'c-foot' },
          h('div', { class: 'c-fcell' }, h('small', { text: 'تاريخ المناسبة' }), h('b', { text: '18 ديسمبر 2026م' })),
          h('div', { class: 'c-fcell c-admin' }, h('b', { text: 'إدارة المدرسة' })),
          h('div', { class: 'c-fcell' }, h('small', { text: 'تاريخ إصدار الشهادة' }), h('b', { text: today }))),
        h('div', { class: 'c-sea', 'aria-hidden': 'true', html: '<svg viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 30Q150 0 300 30T600 30T900 30T1200 30V60H0Z" fill="#287B80" opacity=".5"/><path d="M0 40Q150 10 300 40T600 40T900 40T1200 40V60H0Z" fill="#174C50" opacity=".85"/><path d="M0 40Q150 10 300 40T600 40T900 40T1200 40" fill="none" stroke="#C5A363" stroke-width="2"/></svg>' })));
    return c;
  }

  MD.views.certificate = function () {
    var box = h('div', { class: 'cert-view' }), n = Store.sealCount();
    box.appendChild(h('div', { class: 'sec-head no-print' }, h('h1', { text: 'الشهادة' }), h('p', { class: 'lead', text: 'شهادة إتمام نشاط إلكتروني تعليمي، تُصدر محليًّا على جهازك.' })));
    if (n < 6) {
      box.appendChild(h('div', { class: 'card shell no-print' }, h('h2', { text: 'الشهادة لم تُفعَّل بعد' }),
        h('p', { text: 'تُفعَّل الشهادة بعد الحصول على الأختام الستة. أختامك الآن: ' + n + ' من 6.' }),
        h('div', { class: 'btn-row' }, h('a', { class: 'btn', href: '#/passport', text: 'افتح جواز الإبحار' }), h('a', { class: 'btn ghost', href: '#/map', text: 'تابع رحلتك' }))));
      return box;
    }
    var st = Store.get(); if (st.rememberName && !draft.name) draft.name = st.rememberName;
    var stage = h('div', { class: 'cert-wrap' });
    box.appendChild(stage);
    form();

    function form() {
      clear(stage);
      var nm = h('input', { type: 'text', class: 'txt', id: 'f-name', required: true, maxlength: 60, value: draft.name, autocomplete: 'off', placeholder: 'اكتب الاسم الكامل' });
      var gr = h('select', { class: 'txt', id: 'f-grade' }, h('option', { value: '', text: 'اختياري' }), ['الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع'].map(function (g) { return h('option', { value: g, text: g, selected: draft.grade === g }); }));
      var ct = h('select', { class: 'txt', id: 'f-cat' }, ['طالب', 'معلم', 'ولي أمر', 'زائر'].map(function (g) { return h('option', { value: g, text: g, selected: draft.cat === g }); }));
      var rem = h('input', { type: 'checkbox', id: 'f-rem', checked: !!st.rememberName });
      var err = h('p', { class: 'err hidden', role: 'alert', text: 'الرجاء كتابة اسم المشارك الكامل.' });
      var f = h('form', { class: 'card cert-form no-print', novalidate: true, onsubmit: function (e) {
        e.preventDefault(); var v = nm.value.trim();
        if (v.length < 2) { err.classList.remove('hidden'); nm.focus(); return; }
        draft = { name: v, grade: gr.value, cat: ct.value };
        st.rememberName = rem.checked ? v : null; Store.save(); preview();
      } },
        h('h2', { text: 'بيانات الشهادة' }),
        h('label', { for: 'f-name' }, 'اسم المشارك الكامل (إلزامي)'), nm, err,
        h('label', { for: 'f-grade' }, 'الصف الدراسي'), gr,
        h('label', { for: 'f-cat' }, 'الفئة'), ct,
        h('p', { class: 'muted', text: 'تاريخ إصدار الشهادة يُسجَّل تلقائيًّا: ' + MD.dateAr(new Date()) }),
        h('label', { class: 'check' }, rem, ' تذكّر اسمي على هذا الجهاز (اختياري؛ لا يُرسَل الاسم إلى أي خادم)'),
        h('div', { class: 'btn-row' }, h('button', { class: 'btn', type: 'submit', text: 'معاينة الشهادة' }), h('a', { class: 'btn ghost', href: '#/', text: 'العودة إلى الرئيسية' })));
      stage.appendChild(f); nm.focus();
    }
    function preview() {
      clear(stage);
      var holder = h('div', { class: 'cert-stage' }), cert = build(draft); holder.appendChild(cert);
      stage.appendChild(h('div', { class: 'btn-row center no-print' },
        h('button', { class: 'btn', type: 'button', text: 'طباعة الشهادة', onclick: function () { window.print(); } }),
        h('button', { class: 'btn teal', type: 'button', text: 'حفظ الشهادة بصيغة PDF', title: 'اختر «حفظ بصيغة PDF» من نافذة الطباعة', onclick: function () { MD.ui.toast('في نافذة الطباعة اختر الوجهة: «حفظ بصيغة PDF».'); window.print(); } }),
        h('button', { class: 'btn ghost', type: 'button', text: 'تعديل الاسم', onclick: form }),
        h('a', { class: 'btn ghost', href: '#/', text: 'العودة إلى الرئيسية' })));
      stage.appendChild(holder);
      function fit() { var w = holder.clientWidth, s = Math.min(1, w / 1123); cert.style.transform = 'scale(' + s + ')'; holder.style.height = (794 * s) + 'px'; }
      fit(); window.addEventListener('resize', fit); MD.onLeave(function () { window.removeEventListener('resize', fit); });
    }
    return box;
  };
})(window.MD);
