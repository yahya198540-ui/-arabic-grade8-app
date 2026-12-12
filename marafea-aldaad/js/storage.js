/* الحفظ المحلي: LocalStorage فقط، دون خادم أو قاعدة بيانات */
(function (MD) {
  'use strict';
  var KEY = 'marafea_aldaad_v1';
  var memory = null, usable = true;

  function fresh() {
    return {
      v: 1, points: 0, seals: {}, allBonus: false, finished: null,
      stats: { correct: 0, wrong: 0 }, games: {}, gamesDone: 0,
      best: { sixty: 0, memory: {} }, last: null, sound: false, level: 1, rememberName: null
    };
  }
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) { var o = JSON.parse(raw); return Object.assign(fresh(), o); }
    } catch (e) { usable = false; }
    return fresh();
  }
  var state = load();
  try { window.localStorage.setItem(KEY + '_t', '1'); window.localStorage.removeItem(KEY + '_t'); } catch (e) { usable = false; }

  function save() {
    memory = state;
    if (usable) { try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { usable = false; } }
    window.dispatchEvent(new CustomEvent('md:update'));
  }

  MD.Store = {
    get: function () { return state; },
    usable: function () { return usable; },
    save: save,
    sealCount: function () { return Object.keys(state.seals).length; },
    hasSeal: function (id) { return !!state.seals[id]; },
    addPoints: function (n) { state.points += n; save(); },
    record: function (ok) { if (ok) state.stats.correct++; else state.stats.wrong++; save(); },
    // يمنح ختم المرفأ لأول مرة فقط ويعيد وصفًا لما حدث
    completePort: function (id) {
      var res = { first: false, bonus: 0, all: false };
      if (state.seals[id]) return res;
      state.seals[id] = { at: Date.now(), seen: false };
      state.points += 50; res.first = true; res.bonus = 50;
      if (Object.keys(state.seals).length === MD.PORTS.length && !state.allBonus) {
        state.allBonus = true; state.points += 100; state.finished = Date.now(); res.all = true; res.bonus += 100;
      }
      save(); return res;
    },
    gameDone: function (key, label) {
      state.games[key] = (state.games[key] || 0) + 1; state.gamesDone++;
      state.last = { label: label, at: Date.now() }; save();
    },
    setLevel: function (n) { state.level = n; save(); },
    setSound: function (b) { state.sound = !!b; save(); },
    reset: function () {
      var snd = state.sound; state = fresh(); state.sound = snd; save();
    }
  };
})(window.MD);
