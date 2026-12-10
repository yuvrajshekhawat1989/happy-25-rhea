// Arunachal: playing with Panam, the 7-year-old next door. Three gentle activities, no way to lose:
// catch the ball, hide and seek, fly the kite. Then he gives her something he made.
RV.register(class PlayWithPanam extends RV.Story {
  constructor() { super('PlayWithPanam'); this.hangout = true; }

  build() {
    RV.audio.music('arp');
    const INK = RV.INK;
    RV.art.make(this, 'bg_courtyard', 180, 320, (p) => {
      p.grad(0, 0, 180, 70, ['#9fd3ff', '#e6f6ff']);
      p.circle(150, 18, 8, '#fff3b0');
      for (let x = 0; x < 180; x += 14) { p.circle(x + 7, 66, 9, '#3f8f4f'); p.circle(x + 2, 62, 5, '#4fb06a'); }
      p.r(0, 70, 180, 250, '#86c96f'); p.dither(0, 70, 180, 250, '#7cbf66', 0);
      for (let i = 0; i < 160; i++) p.px(RV.randi(0, 179), RV.randi(72, 318), RV.pick(['#6fae58', '#9bd884', '#ffd166', '#fff6e9']));
      // house with a tin roof
      p.r(6, 40, 58, 40, '#c9a87a'); p.r(2, 30, 66, 12, '#8fa3b8'); for (let x = 4; x < 66; x += 4) p.r(x, 30, 1, 12, '#7a8ea4');
      p.r(28, 56, 14, 24, '#6b4226'); p.r(10, 50, 12, 10, '#bfe6ff'); p.r(48, 50, 12, 10, '#bfe6ff');
      // bamboo fence
      for (let x = 70; x < 180; x += 5) p.r(x, 74, 3, 16, '#c9b24a'); p.r(70, 78, 110, 2, '#a8902e'); p.r(70, 85, 110, 2, '#a8902e');
      // hiding spots: bush, big tree, woodpile, water drum
      p.circle(40, 165, 16, '#2f7a44'); p.circle(32, 160, 9, '#3f9f5a'); p.circle(48, 162, 9, '#3f9f5a');
      p.r(136, 100, 8, 40, '#7a5230'); p.circle(140, 92, 22, '#2f7a44'); p.circle(130, 86, 12, '#3f9f5a'); p.circle(150, 96, 12, '#3f9f5a');
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5 - r; c++) { p.circle(30 + c * 7 + r * 3.5, 240 - r * 6, 3, '#8b5a2b'); p.px(30 + c * 7 + r * 3.5, 240 - r * 6, '#c9a87a'); }
      p.r(126, 214, 20, 26, '#2e86ab'); p.r(126, 214, 20, 3, '#5fa8d3'); p.r(126, 226, 20, 2, '#1f6e8e');
    });
    RV.art.make(this, 'pball', 7, 7, (p) => { p.circle(3, 3, 3, '#e63946'); p.r(1, 3, 5, 1, '#fff6e9'); p.outline(INK); });
    RV.art.make(this, 'kite', 14, 18, (p) => {
      for (let y = 0; y < 14; y++) { const w = y < 7 ? y : 13 - y; p.r(7 - w, y, w * 2 + 1, 1, y < 7 ? '#ff7aa2' : '#ffd166'); }
      p.r(7, 0, 1, 14, '#e2557a'); p.r(1, 7, 13, 1, '#e2557a');
      p.px(7, 15, '#7cc6ff'); p.px(6, 16, '#7cc6ff'); p.px(8, 17, '#7cc6ff');
      p.outline(INK);
    });
    RV.art.make(this, 'chick', 10, 9, (p) => { p.ellipse(5, 5, 4, 3, '#fff6e9'); p.r(6, 1, 3, 3, '#fff6e9'); p.px(9, 2, '#ff9f1c'); p.px(7, 2, INK); p.r(6, 0, 2, 1, '#e63946'); p.outline(INK); });
    RV.img(this, 0, 0, 'bg_courtyard').setOrigin(0);

    this.rhea = RV.chars.sprite(this, 180, 600, 'rhea_arp').setScale(3).setDepth(30);
    this.panam = RV.chars.sprite(this, 90, 330, 'panam').setScale(2).setDepth(20);
    this.hud = RV.ui.title(this, RV.W / 2, 64, '', 8, RV.COL.paper, { origin: 0.5, depth: 60, stroke: RV.COL.ink, strokeThickness: 4 });
    this.hint = RV.ui.text(this, RV.W / 2, 86, '', 20, RV.COL.ink, { origin: [0.5, 0], align: 'center', wrap: 320, depth: 60 });
    this.mode = null;
    this.SPOTS = [
      { name: 'bush', x: 80, y: 330 }, { name: 'tree', x: 280, y: 230 },
      { name: 'woodpile', x: 80, y: 478 }, { name: 'drum', x: 272, y: 454 },
    ];

    // input: drag to move Rhea (catch), tap spots (seek), hold to pull the kite
    this.holding = false;
    this.input.on('pointerdown', (p) => { this.holding = true; this.onTap(p); if (this.mode === 'catch') this.rTarget = p.x; });
    this.input.on('pointermove', (p) => { if (p.isDown && this.mode === 'catch') this.rTarget = p.x; });
    this.input.on('pointerup', () => { this.holding = false; });
    this.keys = this.input.keyboard ? this.input.keyboard.addKeys('LEFT,RIGHT,SPACE') : null;
  }

  async play(id) {
    await this.say([
      ['', 'Panam lives next door. He is seven, and he has decided that {NAME} is his best friend.'],
      ['panam', 'Didi! Didi! Come play! Catch first, then hide and seek, then KITE!', 'happy'],
      ['rhea', 'Okay, okay. Lead the way, captain.', 'happy'],
    ]);
    if (!this.alive(id)) return;
    await this.doCatch(); if (!this.alive(id)) return;
    await this.say([['panam', 'You catch like a goalkeeper! Okay now close your eyes. Count to ten!', 'happy']]);
    if (!this.alive(id)) return;
    await this.doSeek(); if (!this.alive(id)) return;
    await this.say([['panam', 'You always find me! Okay okay. KITE TIME!', 'happy']]);
    if (!this.alive(id)) return;
    await this.doKite(); if (!this.alive(id)) return;
    this.hud.setText(''); this.hint.setText('');
    this.tweens.killTweensOf(this.panam);
    this.panam.setPosition(140, 600).setVisible(true).setAlpha(1);
    await this.say([
      ['panam', 'Didi, you\'re the best. Can we play again tomorrow?', 'happy'],
      ['rhea', 'Tomorrow, and the day after, and the day after that.', 'happy'],
      ['panam', 'I made you something. Don\'t laugh.', 'neutral'],
    ]);
    if (!this.alive(id)) return;
    await this.showGift();
    if (!this.alive(id)) return;
    await this.say([
      ['rhea', '...I\'m not crying. It\'s just very windy.', 'sad'],
      ['rhea', 'This is going right next to my paintings.', 'happy'],
    ]);
    if (!this.alive(id)) return;
    this.next();
  }

  // ── 1. CATCH ─────────────────────────────────────────────────
  doCatch() {
    return new Promise((done) => {
      this.mode = 'catch'; this.caught = 0; this.rTarget = 180;
      this.panam.setPosition(90, 330);
      this.hint.setText('Drag left and right to catch the ball');
      this.ball = RV.img(this, -50, -50, 'pball').setScale(3).setDepth(40);
      this.catchDone = done;
      this.updateCatchHud();
      this.time.delayedCall(700, () => this.throwBall());
    });
  }

  updateCatchHud() { this.hud.setText(`CATCH  ${this.caught}/5`); }

  throwBall() {
    if (this.mode !== 'catch') return;
    this.panam.setFlipX(false);
    this.tweens.add({ targets: this.panam, y: 318, duration: 120, yoyo: true });
    RV.audio.sfx('jump');
    this.flight = { t: 0, x0: this.panam.x + 10, y0: 300, x1: RV.rand(60, 300), y1: 548, dur: RV.rand(1.3, 1.6) };
  }

  // ── 2. HIDE AND SEEK ─────────────────────────────────────────
  doSeek() {
    return new Promise((done) => {
      this.mode = 'seek'; this.found = 0; this.seekDone = done; this.lastSpot = -1;
      this.ball && this.ball.destroy();
      this.hint.setText('Where is Panam? Tap a hiding spot!');
      this.hideAgain();
    });
  }

  hideAgain() {
    this.hud.setText(`FOUND  ${this.found}/3`);
    let s; do { s = RV.randi(0, this.SPOTS.length - 1); } while (s === this.lastSpot);
    this.lastSpot = s; this.spot = this.SPOTS[s]; this.seekT = 0; this.searching = false;
    this.tweens.add({ targets: this.panam, alpha: 0, duration: 300, onComplete: () => { this.panam.setVisible(false); this.searching = true; } });
  }

  // ── 3. KITE ──────────────────────────────────────────────────
  doKite() {
    return new Promise((done) => {
      this.mode = 'kite'; this.kiteDone = done; this.kiteProg = 0;
      this.tweens.killTweensOf(this.panam);
      this.panam.setVisible(true).setAlpha(1).setPosition(110, 600);
      this.rhea.setPosition(200, 600);
      this.kite = RV.img(this, 200, 250, 'kite').setScale(3).setDepth(35);
      this.kite.vy = 0; this.kite.vx = 0; this.gust = 0;
      this.string = this.add.graphics().setDepth(34);
      this.bar = RV.ui.meter(this, 80, 140, 200, 10, RV.COL.mint, 60);
      this.hint.setText('Hold anywhere to pull the kite up. Keep it high!');
    });
  }

  onTap(p) {
    if (this.mode !== 'seek' || !this.searching) return;
    const hit = this.SPOTS.find((s) => RV.dist(p.x, p.y, s.x, s.y) < 56);
    if (!hit) return;
    if (hit === this.spot) {
      this.searching = false; this.found++;
      this.panam.setPosition(hit.x, hit.y + 30).setVisible(true).setAlpha(1);
      this.tweens.add({ targets: this.panam, y: hit.y + 10, duration: 180, yoyo: true });
      RV.audio.sfx('coin');
      RV.ui.pop(this, hit.x, hit.y - 40, RV.pick(['HEHE! YOU FOUND ME!', 'AAAH! CAUGHT!', 'NOOO! AGAIN!']), RV.COL.gold);
      RV.ui.burst(this, hit.x, hit.y - 10, 'heart', 6, [0xffffff], { life: 800, scale: 2, minSpeed: 30, maxSpeed: 90, depth: 70 });
      this.hud.setText(`FOUND  ${this.found}/3`);
      if (this.found >= 3) { this.time.delayedCall(900, () => { this.mode = null; this.seekDone(); }); }
      else this.time.delayedCall(1100, () => this.hideAgain());
    } else {
      RV.audio.sfx('pop');
      const c = RV.img(this, hit.x, hit.y, 'chick').setScale(3).setDepth(45);
      RV.ui.pop(this, hit.x, hit.y - 40, RV.pick(['NOT HERE!', 'BAWK!', 'JUST A CHICKEN']), RV.COL.paper);
      this.tweens.add({ targets: c, y: hit.y - 30, alpha: 0, duration: 700, onComplete: () => c.destroy() });
    }
  }

  showGift() {
    return new Promise((res) => {
      const c = this.add.container(RV.W / 2, 300).setDepth(450).setScale(0.6).setAlpha(0);
      const g = this.add.graphics();
      g.fillStyle(0xfff6e9, 1).fillRect(-130, -110, 260, 220);
      g.lineStyle(3, 0x1a1423, 1).strokeRect(-130, -110, 260, 220);
      // crayon stick figures holding hands, a sun and a heart
      g.lineStyle(4, 0xe2557a, 1);
      g.strokeCircle(-50, -30, 16); g.lineBetween(-50, -14, -50, 30); g.lineBetween(-50, 30, -64, 60); g.lineBetween(-50, 30, -36, 60);
      g.lineBetween(-50, 0, -74, 14); g.lineBetween(-50, 0, -10, 10);
      g.lineStyle(4, 0x2e86ab, 1);
      g.strokeCircle(30, -6, 12); g.lineBetween(30, 6, 30, 36); g.lineBetween(30, 36, 20, 60); g.lineBetween(30, 36, 40, 60);
      g.lineBetween(30, 16, -10, 10); g.lineBetween(30, 16, 52, 28);
      g.lineStyle(4, 0xffd166, 1); g.strokeCircle(90, -74, 14);
      g.fillStyle(0xe63946, 1).fillCircle(-6, -62, 8).fillCircle(8, -62, 8).fillTriangle(-14, -58, 16, -58, 1, -42);
      c.add([g,
        RV.ui.text(this, -50, 74, '{NAME} DIDI', 20, '#e2557a', { origin: 0.5 }),
        RV.ui.text(this, 34, 74, 'ME', 20, '#2e86ab', { origin: 0.5 }),
        RV.ui.text(this, 0, -96, 'MY BEST FRIEND', 18, '#7a4fb0', { origin: 0.5 })]);
      RV.audio.sfx('win');
      this.tweens.add({ targets: c, scale: 1, alpha: 1, angle: -3, duration: 400, ease: 'Back.out' });
      this.time.delayedCall(700, () => this.tap('TAP TO KEEP IT', 600).then(() => {
        this.tweens.add({ targets: c, scale: 0.2, alpha: 0, y: 540, duration: 350, onComplete: () => { c.destroy(); res(); } });
      }));
    });
  }

  update(t, dtMs) {
    const dt = Math.min(dtMs, 50) / 1000;
    if (this.menuOpen) return;

    if (this.mode === 'catch') {
      if (this.keys) { if (this.keys.LEFT.isDown) this.rTarget -= 260 * dt; if (this.keys.RIGHT.isDown) this.rTarget += 260 * dt; }
      this.rTarget = RV.clamp(this.rTarget, 30, RV.W - 30);
      const nx = this.rhea.x + (this.rTarget - this.rhea.x) * Math.min(1, dt * 12);
      this.rhea.walk(Math.abs(nx - this.rhea.x) > 0.6).setFlipX(nx < this.rhea.x - 0.6 ? true : nx > this.rhea.x + 0.6 ? false : this.rhea.flipX);
      this.rhea.x = nx;
      const f = this.flight;
      if (f) {
        f.t += dt / f.dur;
        const k = Math.min(1, f.t);
        this.ball.setPosition(RV.lerp(f.x0, f.x1, k), RV.lerp(f.y0, f.y1, k) - 220 * 4 * k * (1 - k)).setAngle(k * 720);
        if (k >= 1) {
          this.flight = null;
          if (Math.abs(this.ball.x - this.rhea.x) < 36) {
            this.caught++; this.updateCatchHud(); RV.audio.sfx('coin');
            RV.ui.pop(this, this.rhea.x, 470, RV.pick(['CAUGHT!', 'NICE!', 'YAAY DIDI!']), RV.COL.gold);
            this.ball.setPosition(-50, -50);
            if (this.caught >= 5) { this.mode = null; this.rhea.walk(false); this.ball.destroy(); this.time.delayedCall(500, () => this.catchDone()); return; }
          } else {
            RV.ui.pop(this, this.ball.x, 500, RV.pick(['OOPS! AGAIN!', 'HAHA MISSED!', 'ONE MORE!']), RV.COL.paper);
            this.tweens.add({ targets: this.ball, x: this.ball.x + RV.rand(-60, 60), y: 620, alpha: 0, duration: 400, onComplete: () => this.ball.setAlpha(1).setPosition(-50, -50) });
          }
          this.time.delayedCall(800, () => this.throwBall());
        }
      }
    }

    if (this.mode === 'seek' && this.searching) {
      this.seekT += dt;
      if (this.seekT > 4 && Math.floor(this.seekT * 2) % 3 === 0 && !this.wiggling) {   // a little giggle as a hint
        this.wiggling = true;
        RV.ui.pop(this, this.spot.x, this.spot.y - 46, 'hehe', RV.COL.ink);
        this.time.delayedCall(1500, () => { this.wiggling = false; });
      }
    }

    if (this.mode === 'kite') {
      const k = this.kite;
      const pull = this.holding || (this.keys && this.keys.SPACE.isDown);
      this.gust -= dt;
      if (this.gust <= 0) { this.gust = RV.rand(0.8, 1.8); k.vx += RV.rand(-70, 70); k.vy += RV.rand(-30, 60); }
      k.vy += (pull ? -260 : 120) * dt;
      k.vy = RV.clamp(k.vy, -170, 150); k.vx *= 0.98;
      k.x = RV.clamp(k.x + k.vx * dt, 40, RV.W - 40); k.y = RV.clamp(k.y + k.vy * dt, 170, 520);
      if (k.x <= 40 || k.x >= RV.W - 40) k.vx = -k.vx * 0.5;
      k.setAngle(k.vx * 0.12);
      const high = k.y < 330;
      if (high) this.kiteProg += dt / 10;
      this.bar.set(this.kiteProg).color(high ? RV.COL.mint : RV.COL.gold);
      this.hud.setText(high ? 'KITE IS FLYING!' : 'PULL IT UP!');
      this.string.clear().lineStyle(2, 0xfff6e9, 0.9).lineBetween(this.rhea.x - 12, this.rhea.y - 40, k.x, k.y + 24);
      if (this.kiteProg >= 1) {
        this.mode = null;
        RV.audio.sfx('win');
        RV.ui.burst(this, k.x, k.y, 'star', 14, [0xffd166, 0xff7aa2], { life: 900, depth: 70 });
        this.time.delayedCall(800, () => { this.bar.g.destroy(); this.string.destroy(); this.tweens.add({ targets: k, y: -60, duration: 900 }); this.kiteDone(); });
      }
    }
  }
});
