// Arunachal: playing with Panam, Rhea's cousin brother who lives in the same house. He calls her Chichi;
// she calls him Sha (or Panam). Three gentle activities, no way to lose:
// catch the ball, hide and seek, and stopping him from installing ad games on her phone.
// Then he gives her something he made.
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
      // their house, with a tin roof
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
    RV.art.make(this, 'chick', 10, 9, (p) => { p.ellipse(5, 5, 4, 3, '#fff6e9'); p.r(6, 1, 3, 3, '#fff6e9'); p.px(9, 2, '#ff9f1c'); p.px(7, 2, INK); p.r(6, 0, 2, 1, '#e63946'); p.outline(INK); });
    RV.art.make(this, 'finger', 8, 11, (p) => { p.r(2, 0, 3, 6, '#e8c4a0'); p.r(1, 5, 6, 6, '#e8c4a0'); p.r(2, 0, 3, 1, '#f6dcc6'); p.outline(INK); });
    RV.img(this, 0, 0, 'bg_courtyard').setOrigin(0);

    this.rhea = RV.chars.sprite(this, 180, 600, 'rhea_arp').setScale(3).setDepth(30);
    this.panam = RV.chars.sprite(this, 90, 330, 'panam').setScale(2).setDepth(20);
    this.hud = RV.ui.title(this, RV.W / 2, 64, '', 8, RV.COL.paper, { origin: 0.5, depth: 60, stroke: RV.COL.ink, strokeThickness: 4 });
    this.hint = RV.ui.text(this, RV.W / 2, 76, '', 18, RV.COL.ink, { origin: [0.5, 0], align: 'center', wrap: 330, lineSpacing: -4, depth: 60 });
    this.mode = null;
    this.SPOTS = [
      { name: 'bush', x: 80, y: 330 }, { name: 'tree', x: 280, y: 230 },
      { name: 'woodpile', x: 80, y: 478 }, { name: 'drum', x: 272, y: 454 },
    ];

    this.input.on('pointerdown', (p) => { this.onTap(p); if (this.mode === 'catch') this.rTarget = p.x; });
    this.input.on('pointermove', (p) => { if (p.isDown && this.mode === 'catch') this.rTarget = p.x; });
    this.keys = this.input.keyboard ? this.input.keyboard.addKeys('LEFT,RIGHT') : null;
  }

  async play(id) {
    await this.say([
      ['', 'Home. Panam, her cousin brother, has been glued to the TV since morning.'],
      ['rhea', 'Sha! You\'ve been watching TV all day. Come play with me!', 'determined'],
      ['panam', 'Five more minutes, Chichi...', 'neutral'],
      ['rhea', 'Panam. Now. Catch first, then hide and seek.', 'determined'],
      ['panam', 'Okay okay! But I\'m going to win!', 'happy'],
    ]);
    if (!this.alive(id)) return;
    await this.doCatch(); if (!this.alive(id)) return;
    await this.say([['panam', 'You catch like a goalkeeper, Chichi! Okay, close your eyes. Count to ten!', 'happy']]);
    if (!this.alive(id)) return;
    await this.doSeek(); if (!this.alive(id)) return;
    this.tweens.killTweensOf(this.panam);
    this.panam.setVisible(true).setAlpha(1).setPosition(130, 600);
    await this.say([
      ['panam', 'You always find me! ...Chichi, can I play on your phone?', 'happy'],
      ['rhea', 'Fine. Just don\'t install anything, Sha.', 'neutral'],
      ['', 'He immediately started tapping on every ad he could find.'],
      ['rhea', 'SHA! No no no no no!', 'shocked'],
    ]);
    if (!this.alive(id)) return;
    await this.doAds(); if (!this.alive(id)) return;
    const junk = this.installed;
    await this.say([
      ['rhea', junk ? `Phone saved. Mostly. I'll be deleting ${junk === 1 ? 'one game' : junk + ' games'} later.` : 'Phone saved. Not a single ad game. Ha!', 'happy'],
      ['panam', 'Chichi, you\'re the best. Can we play again tomorrow? Instead of TV?', 'happy'],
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
    this.tweens.add({ targets: this.panam, y: 318, duration: 120, yoyo: true });
    RV.audio.sfx('jump');
    this.flight = { t: 0, x0: this.panam.x + 10, y0: 300, x1: RV.rand(60, 300), y1: 548, dur: RV.rand(1.3, 1.6) };
  }

  // ── 2. HIDE AND SEEK ─────────────────────────────────────────
  doSeek() {
    return new Promise((done) => {
      this.mode = 'seek'; this.found = 0; this.seekDone = done; this.lastSpot = -1;
      if (this.ball) this.ball.destroy();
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

  // ── 3. STOP THE AD GAMES ─────────────────────────────────────
  // Her phone fills the screen. Ads pop up; Panam's finger slides to INSTALL. Tap the tiny grey X
  // before the install finishes. The big pink "CLOSE X" buttons are traps that open another ad.
  doAds() {
    return new Promise((done) => {
      this.mode = 'ads'; this.adsDone = done; this.blocked = 0; this.installed = 0; this.ads = []; this.adT = 0.4;
      this.hint.setText('Tap the tiny grey X before it installs! Big CLOSE buttons are traps.');
      this.rhea.setPosition(318, 610); this.panam.setPosition(40, 606);
      this.phone = this.add.container(0, 0).setDepth(40);
      const g = this.add.graphics();
      g.fillStyle(0x1a1423, 1).fillRoundedRect(44, 128, 272, 448, 22);
      g.fillStyle(0x2b2140, 1).fillRoundedRect(50, 134, 260, 436, 18);
      g.fillStyle(0xbfe6ff, 1).fillRect(60, 160, 240, 386);
      g.fillStyle(0x1a1423, 1).fillRoundedRect(150, 142, 60, 8, 4);
      this.phone.add(g);
      this.phone.add(RV.ui.text(this, 68, 162, '12:00', 16, RV.COL.ink));
      // her home screen: a few normal apps
      this.homeIcons = 0;
      [['#e63946', 'Music'], ['#2e9e5b', 'Photos'], ['#7a4fb0', 'Books'], ['#ff9f1c', 'Notes']].forEach(([c, n]) => this.addIcon(c, n, false));
      this.finger = RV.img(this, 40, 560, 'finger').setScale(3).setDepth(48).setVisible(false);
      this.hud.setText(`BLOCKED  0/8`);
    });
  }

  addIcon(color, name, junk) {
    const i = this.homeIcons++;
    const x = 92 + (i % 4) * 58, y = 206 + Math.floor(i / 4) * 66;
    const g = this.add.graphics();
    g.fillStyle(RV.hex(color), 1).fillRoundedRect(x - 20, y - 20, 40, 40, 9);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(x - 16, y - 16, 14, 10, 4);
    const t = RV.ui.text(this, x, y + 30, name, 14, RV.COL.ink, { origin: 0.5 });
    this.phone.add([g, t]);
    if (junk) { g.setScale(0.1); this.tweens.add({ targets: g, scale: 1, duration: 250, ease: 'Back.out' }); }
  }

  spawnAd(trapChained) {
    const names = ['Royal Candy Farm', 'Tile Match Kingdom', 'Mega Truck Sim 3D', 'Bubble Pop Fever', 'Gem Heroes Clash',
      'Cat Cafe Tycoon', 'Sweet Jelly Rush', 'Zombie Farm Party', 'Hairdo Salon Queen', 'Idle Mango Empire'];
    const colors = ['#ff7aa2', '#ffd166', '#7ee0b0', '#7cc6ff', '#b9a3ff', '#ff9f1c'];
    const w = 220, h = 160;
    const y = RV.rand(250, 450), x = 180 + RV.rand(-6, 6);
    const c = this.add.container(x, y).setDepth(45);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35).fillRect(-w / 2 + 5, -h / 2 + 5, w, h);
    g.fillStyle(0xfff6e9, 1).fillRect(-w / 2, -h / 2, w, h);
    g.lineStyle(3, 0x1a1423, 1).strokeRect(-w / 2, -h / 2, w, h);
    const col = RV.hex(RV.pick(colors));
    g.fillStyle(col, 1).fillRect(-w / 2 + 10, -h / 2 + 24, 56, 56);
    g.fillStyle(0xffffff, 0.5).fillCircle(-w / 2 + 30, -h / 2 + 44, 10);
    // big green INSTALL button
    g.fillStyle(0x2e9e5b, 1).fillRect(-w / 2 + 10, h / 2 - 46, w - 20, 36);
    const name = RV.pick(names);
    const parts = [g,
      RV.ui.text(this, -w / 2 + 8, -h / 2 + 4, 'Ad - Sponsored', 14, '#8b8b9e'),
      RV.ui.text(this, -w / 2 + 74, -h / 2 + 26, name, 20, RV.COL.ink, { wrap: 136 }),
      RV.ui.text(this, -w / 2 + 74, -h / 2 + 66, '5.0 stars - FREE!', 16, '#e2557a'),
    ];
    const label = RV.ui.title(this, 0, h / 2 - 28, 'INSTALL', 8, RV.COL.paper, { origin: 0.5 });
    parts.push(label);
    // the tiny, real X (grey, top-right corner)
    const realX = { x: w / 2 - 14, y: -h / 2 + 12 };
    parts.push(RV.ui.text(this, realX.x, realX.y, 'x', 18, '#9a9aa8', { origin: 0.5 }));
    // some ads also show a big, fake "CLOSE X" (it's part of the ad!)
    const trap = Math.random() < 0.45;
    let fake = null;
    if (trap) {
      fake = { x: 40, y: 8, w: 92, h: 28 };
      g.fillStyle(0xff4d6d, 1).fillRect(fake.x - fake.w / 2, fake.y - fake.h / 2, fake.w, fake.h);
      parts.push(RV.ui.title(this, fake.x, fake.y, 'CLOSE X', 8, RV.COL.paper, { origin: 0.5 }));
    }
    c.add(parts);
    c.setScale(0.5); this.tweens.add({ targets: c, scale: 1, duration: 160, ease: 'Back.out' });
    RV.audio.sfx('pop');
    const ad = { c, w, h, realX, fake, label, name, state: 'waiting', t: 0, reach: RV.rand(1.3, 1.9), prog: 0, bar: this.add.graphics() };
    c.add(ad.bar);
    this.ads.push(ad);
    if (trapChained) RV.ui.pop(this, x, y - h / 2 - 16, 'THAT WAS AN AD TOO!', RV.COL.red);
    return ad;
  }

  closeAd(ad) {
    this.ads.splice(this.ads.indexOf(ad), 1);
    this.tweens.add({ targets: ad.c, scale: 0, alpha: 0, duration: 140, onComplete: () => ad.c.destroy() });
    if (!this.ads.some((a) => a.state === 'installing' || a.state === 'waiting')) this.finger.setVisible(false);
  }

  onTap(p) {
    if (this.mode === 'ads') { this.tapAds(p); return; }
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

  tapAds(p) {
    // topmost ad first
    for (let i = this.ads.length - 1; i >= 0; i--) {
      const a = this.ads[i], lx = p.x - a.c.x, ly = p.y - a.c.y;
      if (Math.abs(lx) > a.w / 2 || Math.abs(ly) > a.h / 2) continue;
      // the real X has a slightly generous tap area, since it's tiny on purpose
      if (Math.abs(lx - a.realX.x) < 18 && Math.abs(ly - a.realX.y) < 16) {
        this.blocked++; RV.audio.sfx('coin');
        RV.ui.pop(this, a.c.x, a.c.y - 20, a.state === 'installing' ? 'CANCELLED!' : 'BLOCKED!', RV.COL.mint);
        this.closeAd(a);
        this.hud.setText(`BLOCKED  ${this.blocked}/8`);
        if (this.blocked >= 8) this.finishAds();
        return;
      }
      if (a.fake && Math.abs(lx - a.fake.x) < a.fake.w / 2 && Math.abs(ly - a.fake.y) < a.fake.h / 2) {
        RV.audio.sfx('wrong'); RV.vibrate(40);
        this.spawnAd(true);                        // the "close" button was an ad too
        return;
      }
      return;                                       // tapped the ad somewhere else: nothing happens
    }
  }

  finishAds() {
    this.mode = null;
    this.ads.forEach((a) => a.c.destroy()); this.ads = [];
    this.finger.setVisible(false);
    RV.audio.sfx('win');
    this.time.delayedCall(700, () => {
      this.tweens.add({ targets: this.phone, alpha: 0, duration: 300, onComplete: () => { this.phone.destroy(); this.finger.destroy(); } });
      this.hud.setText(''); this.hint.setText('');
      this.adsDone();
    });
  }

  updateAds(dt) {
    this.adT -= dt;
    if (this.adT <= 0 && this.ads.length < 2) { this.adT = RV.rand(1.2, 2.0); this.spawnAd(false); }
    // Panam's finger goes after the oldest ad that isn't installing yet
    const target = this.ads.find((a) => a.state === 'waiting');
    if (target) {
      target.t += dt;
      const k = Math.min(1, target.t / target.reach);
      const tx = target.c.x, ty = target.c.y + target.h / 2 - 22;
      this.finger.setVisible(true).setPosition(RV.lerp(40, tx, k), RV.lerp(560, ty + 16, k));
      if (k >= 1) { target.state = 'installing'; target.label.setText('INSTALLING'); RV.audio.sfx('blip'); }
    }
    this.ads.forEach((a) => {
      if (a.state !== 'installing') return;
      a.prog += dt / 2.4;
      a.bar.clear().fillStyle(0x1a1423, 1).fillRect(-a.w / 2 + 10, a.h / 2 - 10, a.w - 20, 6).fillStyle(0x7ee0b0, 1).fillRect(-a.w / 2 + 10, a.h / 2 - 10, (a.w - 20) * Math.min(1, a.prog), 6);
      a.label.setText(`INSTALLING ${Math.min(99, Math.floor(a.prog * 100))}%`);
      if (a.prog >= 1) {
        this.installed++;
        RV.audio.sfx('pop');
        RV.ui.pop(this, a.c.x, a.c.y - 30, 'INSTALLED! :(', RV.COL.red);
        RV.ui.pop(this, this.panam.x + 20, this.panam.y - 70, 'YESSS!', RV.COL.gold);
        this.closeAd(a);
        if (this.homeIcons < 16) this.addIcon(RV.pick(['#ff7aa2', '#ffd166', '#7ee0b0', '#7cc6ff', '#b9a3ff']), a.name.split(' ')[0], true);
      }
    });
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
        RV.ui.text(this, -50, 74, 'CHICHI', 20, '#e2557a', { origin: 0.5 }),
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
            RV.ui.pop(this, this.rhea.x, 470, RV.pick(['CAUGHT!', 'NICE!', 'YAAY CHICHI!']), RV.COL.gold);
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

    if (this.mode === 'ads') this.updateAds(dt);
  }
});
