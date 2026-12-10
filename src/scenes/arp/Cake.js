// Finale: blow out 25 candles (mic or swipe), Happy Birthday, credits.
RV.register(class Cake extends RV.Story {
  constructor() { super('Cake'); }

  build() {
    RV.audio.stopMusic();
    RV.art.make(this, 'bg_party', 180, 320, (p) => {
      p.r(0, 0, 180, 320, '#2b1d3a');
      p.dither(0, 0, 180, 200, '#33224a', 0);
      for (let x = 0; x < 180; x += 12) { p.line(x, 10, x + 6, 18, '#ffd166'); p.line(x + 6, 18, x + 12, 10, '#ffd166'); p.circle(x + 6, 19, 1, ['#ff7aa2', '#7cc6ff', '#7ee0b0'][(x / 12) % 3]); }
      p.r(0, 230, 180, 90, '#5a3a2a'); p.r(0, 230, 180, 4, '#7a5a3a');
    });
    RV.img(this, 0, 0, 'bg_party').setOrigin(0);
    RV.art.sheet(this, 'flame', 4, 6, 2, (p, i) => {
      if (i === 0) { p.r(1, 0, 2, 2, '#ffe66d'); p.r(0, 2, 4, 3, '#ff9f1c'); p.r(1, 3, 2, 2, '#ffe66d'); p.r(1, 5, 2, 1, '#ff4d4d'); }
      else { p.r(1, 1, 2, 1, '#ffe66d'); p.r(0, 2, 4, 3, '#ff9f1c'); p.r(1, 2, 2, 2, '#ffe66d'); p.r(1, 5, 2, 1, '#ff4d4d'); p.px(2, 0, '#ffe66d'); }
    });
    if (!this.anims.exists('flicker')) this.anims.create({ key: 'flicker', frames: [{ key: 'flame', frame: 0 }, { key: 'flame', frame: 1 }], frameRate: 6, repeat: -1 });

    const g = this.add.graphics();
    // plate + two tiers
    g.fillStyle(0xd8d0e0, 1).fillEllipse(180, 500, 300, 40);
    g.fillStyle(0xff7aa2, 1).fillRect(50, 400, 260, 96); g.fillStyle(0xffb3c6, 1).fillRect(50, 400, 260, 16);
    for (let x = 56; x < 310; x += 22) g.fillStyle(0xfff6e9, 1).fillCircle(x, 416, 7);
    g.fillStyle(0xb9a3ff, 1).fillRect(90, 316, 180, 86); g.fillStyle(0xd8ccff, 1).fillRect(90, 316, 180, 14);
    for (let x = 96; x < 270; x += 20) g.fillStyle(0xfff6e9, 1).fillCircle(x, 330, 6);
    this.add.text(180, 450, RV.fmt('{NAME}  25'), { fontFamily: RV.FONT_TITLE, fontSize: '16px', color: '#fff6e9', stroke: '#c9184a', strokeThickness: 4 }).setOrigin(0.5);

    // 25 candles: 10 on top tier, 15 on bottom tier
    this.candles = [];
    const cols = [0x7cc6ff, 0xffd166, 0x7ee0b0, 0xfff6e9, 0xff9f1c];
    const place = (n, x0, x1, y) => {
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * ((x1 - x0) / n);
        this.add.rectangle(x, y, 6, 26, cols[i % cols.length]).setOrigin(0.5, 1).setStrokeStyle(1, 0x1a1423);
        const f = this.add.sprite(x, y - 26, 'flame').setScale(3).setOrigin(0.5, 1).play('flicker');
        f.anims.setProgress(Math.random());
        this.candles.push({ x, y: y - 34, f, lit: true });
      }
    };
    place(10, 96, 264, 318);
    place(15, 56, 304, 402);
    this.glow = this.add.rectangle(0, 0, RV.W, RV.H, 0xff9f1c, 0.08).setOrigin(0).setBlendMode(Phaser.BlendModes.ADD);
  }

  blowOut(c) {
    if (!c.lit) return;
    c.lit = false; c.f.destroy();
    const puff = this.add.image(c.x, c.y, 'puffball').setScale(3);
    this.tweens.add({ targets: puff, y: c.y - 40, alpha: 0, scale: 5, duration: 700, onComplete: () => puff.destroy() });
    RV.audio.sfx('puff');
    const left = this.candles.filter((x) => x.lit).length;
    this.glow.setAlpha(0.08 * left / 25 + 0.0);
    if (this.counter) this.counter.setText(left + ' LEFT');
    if (left === 0 && this.onAllOut) this.onAllOut();
  }

  async play(id) {
    await this.say([
      ['', 'One last thing.'],
      ['', 'Twenty-five candles. Make a wish. Any wish. It doesn\'t have to be a plan.'],
    ]);
    if (!this.alive(id)) return;
    this.counter = RV.ui.title(this, 180, 120, '25 LEFT', 16, RV.COL.gold, { origin: 0.5, stroke: RV.COL.ink, strokeThickness: 4 });
    const hint = RV.ui.text(this, 180, 160, 'Swipe across the flames\nor blow into the mic!', 24, RV.COL.paper, { origin: 0.5, align: 'center' });
    let stopMic = null;
    const micBtn = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
      ? RV.ui.button(this, 180, 580, 200, 44, 'USE MIC', async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          RV.audio.init();
          const ctx = RV.audio.context() || new (window.AudioContext || window.webkitAudioContext)();
          const src = ctx.createMediaStreamSource(stream);
          const an = ctx.createAnalyser(); an.fftSize = 512; src.connect(an);
          const buf = new Float32Array(an.fftSize);
          let acc = 0;
          const ev = this.time.addEvent({
            delay: 40, loop: true, callback: () => {
              an.getFloatTimeDomainData(buf);
              let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
              const rms = Math.sqrt(s / buf.length);
              if (rms > 0.12) { acc += rms; if (acc > 0.25) { acc = 0; const lit = this.candles.filter((c) => c.lit); if (lit.length) this.blowOut(RV.pick(lit)); } }
            },
          });
          stopMic = () => { ev.remove(); stream.getTracks().forEach((t) => t.stop()); };
          hint.setText('Blow!');
        } catch (e) {
          hint.setText('No mic? No problem.\nSwipe across the flames!');
        }
      }) : null;

    const onPtr = (p) => {
      if (!p.isDown || this.menuOpen) return;
      this.candles.forEach((c) => { if (c.lit && Math.abs(p.x - c.x) < 16 && Math.abs(p.y - c.y) < 34) this.blowOut(c); });
    };
    this.input.on('pointerdown', onPtr); this.input.on('pointermove', onPtr);

    await new Promise((r) => { this.onAllOut = r; });
    if (!this.alive(id)) return;
    this.input.off('pointerdown', onPtr); this.input.off('pointermove', onPtr);
    if (stopMic) stopMic();
    if (micBtn) micBtn.destroy();
    hint.destroy(); this.counter.destroy();
    RV.vibrate([60, 40, 60]);
    this.glow.setAlpha(0);
    await this.wait(400);
    if (!this.alive(id)) return;
    this.cameras.main.flash(400, 255, 240, 220);
    const confetti = () => RV.ui.burst(this, RV.rand(40, RV.W - 40), -10, 'dot', 40,
      [0xff7aa2, 0xffd166, 0x7ee0b0, 0x7cc6ff, 0xb9a3ff], { gravity: 220, life: 2600, minSpeed: 40, maxSpeed: 220, angle: { min: 30, max: 150 }, scale: 3, depth: 90 });
    confetti(); this.time.addEvent({ delay: 700, repeat: 8, callback: confetti });
    const t1 = RV.ui.title(this, 180, 140, 'HAPPY 25TH\nBIRTHDAY,', 16, RV.COL.paper, { origin: 0.5, align: 'center', lineSpacing: 10, stroke: RV.COL.rose, strokeThickness: 6, depth: 95 });
    const t2 = RV.ui.title(this, 180, 220, RV.NAME.toUpperCase() + '!', 32, RV.COL.gold, { origin: 0.5, stroke: RV.COL.ink, strokeThickness: 8, depth: 95 });
    [t1, t2].forEach((t, i) => { t.setScale(0); this.tweens.add({ targets: t, scale: 1, duration: 500, delay: i * 300, ease: 'Back.out' }); });
    const HB = [['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
      ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]];
    await new Promise((r) => RV.audio.melody(HB, 110, r));
    if (!this.alive(id)) return;
    await this.wait(600);
    if (!this.alive(id)) return;
    await this.credits(id);
  }

  async credits(id) {
    RV.audio.music('finale');
    const D = 200;
    this.add.rectangle(0, 0, RV.W, RV.H, 0x1a1423, 0.92).setOrigin(0).setDepth(D);
    const lines = [
      ['t', 'RHEAVERSE'], ['s', ''],
      ['b', 'starring'], ['g', '{NAME}'], ['s', ''],
      ['p', 'CHAPTER 1 - COIMBATORE'], ['b', 'Race to Class'], ['b', 'Escape Abita'], ['b', 'Graduation (the first one)'], ['s', ''],
      ['p', 'CHAPTER 2 - BANGALORE'], ['b', 'First Day at Christ'], ['b', 'Cubbon Chill'], ['b', 'Deadline Typer'],
      ['b', 'Move-in Day'], ['b', 'Ecoworld Burger Stack'], ['b', 'The Big Red Button'], ['s', ''],
      ['p', 'CHAPTER 3 - ARUNACHAL'], ['b', 'Art Studio'], ['b', 'Playing with Panam'], ['b', 'Teacher {NAME}'], ['s', ''],
      ['b', 'Chapter 26 is still unwritten.'], ['b', 'That\'s the exciting part.'], ['s', ''], ['s', ''],
      ['g', 'THE END'], ['b', '(for now)'], ['s', ''], ['s', ''],
      ['p', 'P.S.'], ['b', 'Don\'t forget to get'], ['b', 'your passport!'],
    ];
    const c = this.add.container(0, RV.H + 20).setDepth(D + 1);
    let y = 0;
    lines.forEach(([k, s]) => {
      let t;
      if (k === 't') t = RV.ui.title(this, 180, y, s, 24, RV.COL.paper, { origin: [0.5, 0], stroke: RV.COL.rose, strokeThickness: 6 });
      else if (k === 'g') t = RV.ui.title(this, 180, y, s, 16, RV.COL.gold, { origin: [0.5, 0] });
      else if (k === 'p') t = RV.ui.title(this, 180, y, s, 8, RV.COL.pink, { origin: [0.5, 0] });
      else t = RV.ui.text(this, 180, y, s, 24, RV.COL.paper, { origin: [0.5, 0] });
      c.add(t);
      y += k === 's' ? 20 : (k === 't' ? 44 : 32);
    });
    const endY = RV.H / 2 - y + 30;
    let fast = false;
    const z = this.add.zone(0, 0, RV.W, RV.H).setOrigin(0).setInteractive().setDepth(D + 2);
    z.on('pointerdown', () => { fast = true; });
    await new Promise((resolve) => {
      const ev = this.time.addEvent({
        delay: 16, loop: true, callback: () => {
          c.y -= fast ? 12 : 0.9;
          if (c.y <= endY) { c.y = endY; ev.remove(); resolve(); }
        },
      });
    });
    if (!this.alive(id)) return;
    z.destroy();
    RV.save.set('done', true); RV.save.set('idx', 0);
    await this.wait(fast ? 1200 : 3500);              // let the P.S. sit on screen for a moment
    if (!this.alive(id)) return;
    await this.postCredits(id);
    if (!this.alive(id)) return;
    RV.ui.button(this, 180, 600, 220, 48, 'PLAY AGAIN', () => { RV.save.set('idx', 0); this.scene.start('Title'); }, { depth: 400 });
  }

  // Post-credits: back in her bedroom, the phone she got pulled into spits her back out.
  async postCredits(id) {
    const P = 300;                                     // above the credits
    const CX = RV.W / 2, CY = 300, S = 8;
    this.cameras.main.fadeOut(600, 0, 0, 0);
    await this.wait(700);
    if (!this.alive(id)) return;
    RV.audio.stopMusic();
    RV.bedroomArt(this);
    RV.img(this, 0, 0, 'bg_bedroom').setOrigin(0).setDepth(P);
    const dim = this.add.rectangle(0, 0, RV.W, RV.H, 0x1a1423, 0.55).setOrigin(0).setDepth(P + 1);
    const phone = RV.img(this, CX, CY, 'phone').setScale(S).setDepth(P + 2);
    const scr = { x: CX - 4 * S, y: CY - 6 * S, w: 8 * S, h: 11 * S };   // the phone texture's screen area
    const glow = this.add.rectangle(CX, scr.y + scr.h / 2, scr.w, scr.h, 0xfff6e9, 1).setDepth(P + 3).setAlpha(0);
    const swirl = this.add.graphics().setDepth(P + 4);
    const tag = RV.ui.title(this, CX, 60, 'MEANWHILE, IN ARUNACHAL...', 8, RV.COL.gold, { origin: 0.5, depth: P + 5 });
    this.cameras.main.fadeIn(600, 0, 0, 0);
    await this.wait(900);
    if (!this.alive(id)) return;

    // the phone buzzes, the screen lights up and the vortex starts spinning again
    RV.audio.sfx('pop');
    await this.tween({ targets: phone, angle: { from: -8, to: 8 }, duration: 60, yoyo: true, repeat: 5 });
    if (!this.alive(id)) return;
    phone.setAngle(0);
    this.tween({ targets: glow, alpha: 1, duration: 400 });
    const spin = { a: 0 };
    const sp = this.tweens.add({
      targets: spin, a: -Math.PI * 8, duration: 1600, repeat: -1, onUpdate: () => {
        swirl.clear();
        for (let i = 0; i < 6; i++) {
          const r = 6 + i * 6, a = spin.a + i * 0.9;
          swirl.lineStyle(3, [0xff7aa2, 0xb9a3ff, 0x7cc6ff][i % 3], 1);
          swirl.beginPath(); swirl.arc(CX, CY, r, a, a + Math.PI * 1.2); swirl.strokePath();
        }
      },
    });
    RV.audio.sfx('whoosh');
    await this.wait(900);
    if (!this.alive(id)) return;

    // ...and out she comes, spinning
    const rhea = RV.chars.sprite(this, CX, CY + 20, 'rhea').setScale(0).setDepth(P + 6);
    RV.audio.sfx('plane');
    this.cameras.main.flash(300, 255, 246, 233);
    RV.ui.burst(this, CX, CY, 'spark', 28, [0xffd166, 0xff7aa2, 0xffffff], { life: 900, maxSpeed: 180, depth: P + 7 });
    this.tweens.add({ targets: rhea, angle: { from: -720, to: 0 }, duration: 1000, ease: 'Cubic.out' });
    await this.tween({ targets: rhea, x: 230, y: 470, scale: 4, duration: 1000, ease: 'Cubic.out' });
    if (!this.alive(id)) return;
    // thud: she lands on the floor
    RV.audio.sfx('wrong'); RV.vibrate(60);
    this.cameras.main.shake(200, 0.01);
    await this.tween({ targets: rhea, y: 458, duration: 120, yoyo: true, ease: 'Sine.out' });
    if (!this.alive(id)) return;

    // the portal closes, the phone drops back onto the rug
    sp.stop(); swirl.clear(); tag.destroy();
    this.tweens.add({ targets: glow, alpha: 0, duration: 300 });
    this.tweens.add({ targets: dim, alpha: 0, duration: 500 });
    await this.tween({ targets: phone, x: 120, y: 380, scale: 3, duration: 500, ease: 'Sine.inOut' });
    if (!this.alive(id)) return;
    this.tweens.add({ targets: rhea, x: rhea.x - 4, duration: 70, yoyo: true, repeat: 3 });   // dizzy wobble
    await this.wait(500);
    if (!this.alive(id)) return;
    await this.say([['rhea', 'That was a crazy dream!!', 'shocked']]);
  }
});
