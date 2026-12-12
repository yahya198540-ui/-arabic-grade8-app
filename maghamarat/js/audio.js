/* أصوات مُولَّدة برمجيًّا (Web Audio) + قراءة عربية عبر مُصنِّع الكلام إن توفّر */
(function () {
  let ac = null, master = null, noiseBuf = null, voice = null, voiceChecked = false;

  function ctx() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ac = new C(); } catch (e) { return null; }
      master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  const on = () => MA.store.get().sound;

  function tone(freq, t0, dur, type, vol, slideTo) {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, a.currentTime + t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + t0 + dur);
    g.gain.setValueAtTime(0.0001, a.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, a.currentTime + t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g); g.connect(master);
    o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
  }
  function noise(t0, dur, freq, vol, q) {
    const a = ctx(); if (!a) return;
    const s = a.createBufferSource(); s.buffer = noiseBuf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 0.8;
    const g = a.createGain();
    g.gain.setValueAtTime(vol, a.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(a.currentTime + t0, Math.random() * 0.1); s.stop(a.currentTime + t0 + dur + 0.02);
  }

  const sfx = {
    pop()    { noise(0, 0.16, 1800, 0.9, 0.6); tone(520, 0, 0.14, 'sine', 0.35, 90); noise(0.02, 0.1, 4200, 0.4, 1.2); },
    clack()  { tone(340, 0, 0.07, 'triangle', 0.4, 170); noise(0, 0.05, 900, 0.5, 2); },
    place()  { tone(520, 0, 0.1, 'sine', 0.3, 700); noise(0, 0.04, 1500, 0.25, 2); },
    correct(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.085, 0.22, 'triangle', 0.3)); },
    star()   { tone(1318, 0, 0.18, 'sine', 0.22); tone(1760, 0.09, 0.28, 'sine', 0.2); tone(2093, 0.18, 0.35, 'sine', 0.14); },
    badge()  { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.4, 'triangle', 0.3)); tone(1568, 0.7, 0.6, 'sine', 0.2); },
    wrong()  { tone(260, 0, 0.2, 'triangle', 0.25, 170); },
    tick()   { tone(880, 0, 0.05, 'square', 0.1); }
  };

  function findVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices() || [];
    voiceChecked = true;
    voice = vs.find(v => /^ar([-_]|$)/i.test(v.lang)) || null;
    return voice;
  }
  if ('speechSynthesis' in window) {
    try { speechSynthesis.onvoiceschanged = findVoice; } catch (e) { /* */ }
    findVoice();
  }

  MA.audio = {
    unlock() { ctx(); },
    play(name) { if (on() && sfx[name]) { try { sfx[name](); } catch (e) { /* */ } } },
    hasVoice() { if (!voiceChecked || !voice) findVoice(); return !!voice; },
    speak(text, force) {
      if (!('speechSynthesis' in window)) return false;
      if (!force && !on()) return false;
      if (!this.hasVoice()) return false;
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = voice.lang || 'ar-SA'; u.voice = voice; u.rate = 0.85; u.pitch = 1.1; u.volume = 1;
        speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    },
    stopSpeech() { try { speechSynthesis.cancel(); } catch (e) { /* */ } }
  };
})();
