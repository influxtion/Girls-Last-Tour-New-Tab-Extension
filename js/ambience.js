/* ambience.js — WebAudio-synthesized end-of-world ambience.
   No audio files: filtered noise for wind, a low oscillator for the idling
   engine. Copyright-clean and tiny.

   Browsers create an AudioContext in the "suspended" state until a user
   gesture, so start() must resume() it — and if the page hasn't been
   interacted with yet, resume on the first pointer/key event. */

(function () {
  let ctx = null;
  let nodes = null;
  let on = false;
  let gestureArmed = false;

  function makeNoiseBuffer(audio) {
    const len = audio.sampleRate * 2;
    const buf = audio.createBuffer(1, len, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  // Resume the context now if allowed; otherwise resume on the first gesture.
  function ensureRunning() {
    if (!ctx) return;
    ctx.resume && ctx.resume().catch(() => {});
    if (ctx.state === 'running' || gestureArmed) return;
    gestureArmed = true;
    const wake = () => {
      gestureArmed = false;
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      if (ctx) ctx.resume && ctx.resume().catch(() => {});
    };
    window.addEventListener('pointerdown', wake, { once: true });
    window.addEventListener('keydown', wake, { once: true });
  }

  function buildGraph() {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    // Wind: looping noise through a slow-moving lowpass.
    const wind = ctx.createBufferSource();
    wind.buffer = makeNoiseBuffer(ctx);
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 420;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.18;
    const lfo = ctx.createOscillator();   // makes the wind breathe
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(windFilter.frequency);
    wind.connect(windFilter).connect(windGain).connect(master);

    // Engine idle: low sawtooth, very quiet.
    const eng = ctx.createOscillator();
    eng.type = 'sawtooth';
    eng.frequency.value = 41;
    const engFilter = ctx.createBiquadFilter();
    engFilter.type = 'lowpass';
    engFilter.frequency.value = 160;
    const engGain = ctx.createGain();
    engGain.gain.value = 0.05;
    eng.connect(engFilter).connect(engGain).connect(master);

    wind.start();
    lfo.start();
    eng.start();
    // Fade in. The ramp is in context time, so it only advances once the
    // context is actually running (i.e. after resume), which is what we want.
    master.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 1.6);
    nodes = { master, wind, lfo, eng };
  }

  function start() {
    if (on) { ensureRunning(); return; }
    on = true;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    buildGraph();
    ensureRunning();
  }

  function stop() {
    if (!on) return;
    on = false;
    if (!ctx || !nodes) return;
    const c = ctx, n = nodes;
    try { n.master.gain.cancelScheduledValues(c.currentTime); } catch (e) {}
    try { n.master.gain.setValueAtTime(Math.max(n.master.gain.value, 0.0001), c.currentTime); } catch (e) {}
    try { n.master.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.8); } catch (e) {}
    setTimeout(() => {
      try { n.wind.stop(); n.lfo.stop(); n.eng.stop(); c.close(); } catch (e) {}
    }, 900);
    ctx = null; nodes = null;
  }

  window.LastTourAmbience = {
    toggle() { on ? stop() : start(); return on; },
    enable() { if (!on) start(); },     // idempotent: turn on if off
    isOn() { return on; }
  };
})();
