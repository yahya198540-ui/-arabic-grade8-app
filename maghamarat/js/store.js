/* حفظ التقدم محليًّا في المتصفح فقط (LocalStorage) — لا يُرسل شيء إلى أي خادم */
(function () {
  const KEY = 'maghamarat-aldad-v1';
  const def = { name: '', grade: 0, points: 0, stars: 0, badges: [], rounds: 0, sound: true, reduce: null };
  let mem = null;
  function load() {
    try {
      const o = JSON.parse(localStorage.getItem(KEY) || '{}');
      return Object.assign({}, def, o, { badges: Array.isArray(o.badges) ? o.badges : [] });
    } catch (e) { return Object.assign({}, def, { badges: [] }); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* وضع التصفح الخاص */ } }
  mem = load();
  MA.store = {
    get: () => mem,
    set(k, v) { mem[k] = v; save(); },
    /* إضافة نقاط ونجمة؛ تُعيد الأوسمة الجديدة التي تم استحقاقها */
    award(points) {
      mem.points += points; mem.stars += 1;
      const fresh = [];
      MA.BADGES.forEach(b => {
        if (mem.points >= b.need && mem.badges.indexOf(b.id) < 0) { mem.badges.push(b.id); fresh.push(b); }
      });
      save();
      return fresh;
    },
    roundDone() { mem.rounds += 1; save(); },
    currentBadge() {
      let cur = null;
      MA.BADGES.forEach(b => { if (mem.badges.indexOf(b.id) >= 0) cur = b; });
      return cur;
    },
    reset() {
      const keep = { sound: mem.sound, reduce: mem.reduce };
      mem = Object.assign({}, def, { badges: [] }, keep);
      save();
    }
  };
})();
