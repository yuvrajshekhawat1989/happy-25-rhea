// Chiptune synth: sound effects + looping music, all generated with WebAudio (no audio files).
(function (RV) {
  let ctx = null, master = null, musicGain = null, sfxGain = null;
  let muted = !!RV.save.get('mute');
  let current = null; // { name, timer }
  let melodyTimer = null;

  function freq(n) {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    if (!m) return 0;
    const semi = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (semi + (parseInt(m[3], 10) - 4) * 12) / 12);
  }

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.55; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.8; sfxGain.connect(master);
    if (pendingMusic) { const n = pendingMusic; pendingMusic = null; music(n); }
  }

  function tone(f, t, dur, type, vol, dest, slideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.03);
  }

  let noiseBuf = null;
  function noise(t, dur, vol, dest, hp) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = s;
    if (hp) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; s.connect(f); node = f; }
    node.connect(g); g.connect(dest);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
  }

  const SFX = {
    blip: (t) => tone(660, t, 0.05, 'square', 0.08, sfxGain),
    select: (t) => { tone(523, t, 0.07, 'square', 0.12, sfxGain); tone(784, t + 0.07, 0.1, 'square', 0.12, sfxGain); },
    jump: (t) => tone(300, t, 0.14, 'square', 0.12, sfxGain, 700),
    coin: (t) => { tone(988, t, 0.06, 'square', 0.1, sfxGain); tone(1319, t + 0.06, 0.14, 'square', 0.1, sfxGain); },
    hit: (t) => { noise(t, 0.2, 0.35, sfxGain); tone(180, t, 0.2, 'square', 0.15, sfxGain, 60); },
    slap: (t) => { noise(t, 0.12, 0.6, sfxGain, 1200); tone(220, t, 0.08, 'square', 0.12, sfxGain, 90); },
    whoosh: (t) => noise(t, 0.25, 0.18, sfxGain, 2500),
    win: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.1, 0.25, 'square', 0.12, sfxGain)); },
    lose: (t) => { [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.15, 0.3, 'triangle', 0.2, sfxGain)); },
    pop: (t) => tone(500, t, 0.08, 'sine', 0.22, sfxGain, 1000),
    wrong: (t) => tone(160, t, 0.25, 'sawtooth', 0.1, sfxGain, 100),
    type: (t) => tone(1100 + Math.random() * 300, t, 0.02, 'square', 0.04, sfxGain),
    tick: (t) => tone(1000, t, 0.03, 'square', 0.06, sfxGain),
    plane: (t) => tone(400, t, 0.6, 'sine', 0.08, sfxGain, 900),
    puff: (t) => noise(t, 0.3, 0.25, sfxGain, 600),
    ring: (t) => { [0, 0.12].forEach((o) => { tone(1320, t + o, 0.09, 'square', 0.06, sfxGain); tone(1760, t + o + 0.05, 0.05, 'square', 0.05, sfxGain); }); },
    stamp: (t) => { noise(t, 0.15, 0.5, sfxGain, 200); tone(90, t, 0.2, 'square', 0.2, sfxGain, 50); },
  };

  // Music: 8th-note steps. '.' = rest, '-' = hold previous note. '|' is just a visual bar line.
  const TRACKS = {
    title: { bpm: 96, drums: false,
      lead: 'E5 - G5 - A5 - G5 E5 | D5 - - - C5 - D5 E5 | G5 - E5 - D5 - C5 A4 | C5 - - - - - . .',
      bass: 'C3 - - - C3 - - - | G2 - - - G2 - - - | A2 - - - A2 - - - | F2 - - - G2 - - -' },
    cbe: { bpm: 132, drums: true,
      lead: 'D5 . F#5 . A5 . F#5 . | G5 . E5 . C#5 . E5 . | D5 . F#5 . A5 . B5 . | A5 - F#5 . E5 - D5 .',
      bass: 'D3 . A2 . D3 . A2 . | E3 . A2 . E3 . A2 . | D3 . A2 . G2 . G2 . | A2 . A2 . D3 . . .' },
    tense: { bpm: 150, drums: true,
      lead: 'E5 . E5 . G5 . E5 . | D#5 . D#5 . F#5 . D#5 . | E5 . E5 . B5 . A5 . | G5 . F#5 . E5 . D#5 .',
      bass: 'E2 E3 E2 E3 E2 E3 E2 E3 | B1 B2 B1 B2 B1 B2 B1 B2 | C2 C3 C2 C3 C2 C3 C2 C3 | B1 B2 B1 B2 B1 B2 B1 B2' },
    blr: { bpm: 120, drums: true,
      lead: 'A4 . C5 . E5 . D5 C5 | . . A4 . G4 . A4 . | C5 . E5 . G5 . E5 D5 | C5 - A4 - . . . .',
      bass: 'A2 . A2 A3 A2 . A2 A3 | F2 . F2 F3 F2 . F2 F3 | C3 . C3 C4 C3 . C3 C4 | G2 . G2 G3 G2 . G2 G3' },
    office: { bpm: 110, drums: false,
      lead: 'C5 . E5 . G5 . E5 . | B4 . D5 . G5 . D5 . | A4 . C5 . E5 . C5 . | F4 . A4 . C5 . A4 .',
      bass: 'C3 - - - - - - - | G2 - - - - - - - | A2 - - - - - - - | F2 - - - - - - -' },
    chill: { bpm: 84, drums: false,
      lead: 'E5 - - - D5 - C5 - | G4 - - - - - . . | A4 - C5 - E5 - D5 - | C5 - - - - - . .',
      bass: 'C3 - - - - - - - | E2 - - - - - - - | F2 - - - - - - - | G2 - - - - - - -' },
    arp: { bpm: 88, drums: false,
      lead: 'G4 - A4 - C5 - D5 - | E5 - - - D5 - C5 - | A4 - C5 - D5 - G4 - | A4 - - - - - . .',
      bass: 'C3 - - - G2 - - - | A2 - - - E2 - - - | F2 - - - C3 - - - | G2 - - - - - - -' },
    finale: { bpm: 80, drums: false,
      lead: 'C5 - - - E5 - G5 - | A5 - - - G5 - - - | F5 - E5 - D5 - C5 - | D5 - - - - - - -',
      bass: 'C3 - - - - - - - | F2 - - - - - - - | A2 - - - G2 - - - | G2 - - - - - - -' },
  };
  const parse = (s) => s.split(/\s+/).filter((x) => x && x !== '|');
  Object.values(TRACKS).forEach((tr) => { tr.L = parse(tr.lead); tr.B = parse(tr.bass); });

  function noteLen(arr, i) { let n = 1; while (arr[(i + n) % arr.length] === '-' && n < arr.length) n++; return n; }

  let pendingMusic = null;
  function music(name) {
    if (!ctx) { pendingMusic = name; return; }
    if (current && current.name === name) return;
    stopMusic();
    if (!name || !TRACKS[name]) return;
    const tr = TRACKS[name];
    const stepDur = 60 / tr.bpm / 2;
    let step = 0;
    let next = ctx.currentTime + 0.08;
    const state = { name };
    state.timer = setInterval(() => {
      while (next < ctx.currentTime + 0.25) {
        const i = step % tr.L.length;
        const ln = tr.L[i], bn = tr.B[i % tr.B.length];
        if (ln !== '.' && ln !== '-') tone(freq(ln), next, stepDur * noteLen(tr.L, i) * 0.95, 'square', tr.vol || 0.05, musicGain);
        if (bn && bn !== '.' && bn !== '-') tone(freq(bn), next, stepDur * noteLen(tr.B, i % tr.B.length) * 0.95, 'triangle', 0.12, musicGain);
        if (tr.drums) {
          if (i % 2 === 1) noise(next, 0.04, 0.05, musicGain, 6000);
          if (i % 4 === 0) tone(110, next, 0.08, 'sine', 0.18, musicGain, 50);
        }
        step++;
        next += stepDur;
      }
    }, 50);
    current = state;
  }

  function stopMusic() {
    pendingMusic = null;
    if (current) { clearInterval(current.timer); current = null; }
    if (melodyTimer) { clearTimeout(melodyTimer); melodyTimer = null; }
  }

  // Play a one-off melody: [[note, beats], ...]
  function melody(notes, bpm, onDone) {
    stopMusic();
    if (!ctx) { if (onDone) onDone(); return; }
    const beat = 60 / bpm;
    let t = ctx.currentTime + 0.1;
    notes.forEach(([n, b]) => {
      tone(freq(n), t, beat * b * 0.9, 'square', 0.09, musicGain);
      tone(freq(n) / 2, t, beat * b * 0.9, 'triangle', 0.1, musicGain);
      t += beat * b;
    });
    melodyTimer = setTimeout(() => { melodyTimer = null; if (onDone) onDone(); }, (t - ctx.currentTime) * 1000);
  }

  // ── 8-bit song player ─────────────────────────────────────────────
  // Plays a converted note file (see tools/chiptune): { d, l:[t,dur,midi..], b:[t,dur,midi..], k:[t..], h:[t..] }
  // with times in centiseconds. Square-wave melody, triangle bass, noise hats, sine kick. Returns a controller.
  let currentSong = null;
  function song(data, onEnd) {
    if (currentSong) currentSong.stop();
    stopMusic();
    if (!ctx) return null;
    const L = data.l || [], B = data.b || [], K = data.k || [], H = data.h || [], D = data.d / 100;
    const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
    let out = null, offset = 0, t0 = 0, li = 0, bi = 0, ki = 0, hi = 0, timer = null, playing = false;
    const first = (arr, stride, pos) => { let i = 0; while (i < arr.length && arr[i] / 100 < pos) i += stride; return i; };
    const at = (cs) => t0 + (cs / 100 - offset);
    function note(f, t, dur, type, vol) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.008);
      g.gain.setValueAtTime(vol * 0.85, Math.max(t + 0.01, t + dur - 0.04));
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + dur + 0.02);
    }
    function pump() {
      const now = ctx.currentTime, horizon = now + 0.35;
      while (li < L.length && at(L[li]) < horizon) { note(mf(L[li + 2]), Math.max(now, at(L[li])), Math.min(L[li + 1] / 100, 1.5), 'square', 0.04); li += 3; }
      while (bi < B.length && at(B[bi]) < horizon) { note(mf(B[bi + 2]), Math.max(now, at(B[bi])), Math.min(B[bi + 1] / 100, 1.5), 'triangle', 0.13); bi += 3; }
      while (ki < K.length && at(K[ki]) < horizon) { tone(130, Math.max(now, at(K[ki])), 0.12, 'sine', 0.2, out, 45); ki++; }
      while (hi < H.length && at(H[hi]) < horizon) { noise(Math.max(now, at(H[hi])), 0.03, 0.03, out, 7000); hi++; }
      if (offset + (now - t0) >= D) { ctl.stop(); if (onEnd) onEnd(); }
    }
    const ctl = {
      play() {
        if (playing) return;
        out = ctx.createGain(); out.connect(musicGain);
        t0 = ctx.currentTime + 0.06;
        li = first(L, 3, offset); bi = first(B, 3, offset); ki = first(K, 1, offset); hi = first(H, 1, offset);
        playing = true; timer = setInterval(pump, 60); pump();
      },
      pause() {
        if (!playing) return;
        offset += Math.max(0, ctx.currentTime - t0);
        playing = false; clearInterval(timer);
        if (out) { out.disconnect(); out = null; }   // silences notes already scheduled
      },
      stop() { ctl.pause(); offset = 0; if (currentSong === ctl) currentSong = null; },
      get playing() { return playing; },
      get position() { return playing ? offset + (ctx.currentTime - t0) : offset; },
      duration: D,
    };
    currentSong = ctl;
    ctl.play();
    return ctl;
  }

  RV.audio = {
    init,
    sfx(name) { if (!ctx || muted || !SFX[name]) return; try { SFX[name](ctx.currentTime); } catch (e) { /* ignore */ } },
    music, stopMusic, melody, song,
    get muted() { return muted; },
    toggleMute() {
      muted = !muted; RV.save.set('mute', muted);
      if (master) master.gain.value = muted ? 0 : 1;
      return muted;
    },
    context() { return ctx; },
    output() { return master; },
  };

  // Browsers only allow audio after a user gesture; unlock on the first one.
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) => window.addEventListener(ev, init, { passive: true }));
})(RV);
