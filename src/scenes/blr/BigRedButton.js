// Level 11: dodge 8 months of meeting invites, then hold RESIGN through Radha's pop-ups.
RV.register(class BigRedButton extends RV.Level {
  constructor() { super('BigRedButton'); }

  meta() {
    return {
      title: 'THE BIG RED BUTTON',
      music: 'office',
      bg: '#cfd9e6',
      how: 'PART 1: Drag left/right to dodge 8 months of office toxicity. 3 hits and it gets to you.\n\nPART 2: Press and HOLD the big red button.\nPop-ups will block it. Tap them away, then keep holding.',
      intro: [
        ['', 'Eight months of corporate.'],
        ['rhea', 'Radha screaming at everyone. Coworkers gossiping and stealing credit. "Just ChatGPT it." Weekends gone. Every. Single. Day.', 'sad'],
        ['rhea', 'Nobody here writes with their heart anymore. I think I\'m done.', 'determined'],
        ['manager', 'DONE?! You\'re the only one here who isn\'t TRASH!', 'shocked'],
      ],
      outro: [
        ['rhea', 'What now???', 'shocked'],
        ['rhea', 'Back to Arunachal, I guess.', 'neutral'],
      ],
    };
  }

  build() {
    RV.art.make(this, 'bg_cal', 180, 320, (p) => {
      p.r(0, 0, 180, 320, '#e8eef5');
      for (let y = 30; y < 320; y += 36) p.r(0, y, 180, 1, '#cfd9e6');
      for (let x = 0; x < 180; x += 26) p.r(x, 30, 1, 290, '#cfd9e6');
      p.r(0, 22, 180, 8, '#00a6a6');
    });
    RV.img(this, 0, 0, 'bg_cal').setOrigin(0);
    this.monthT = RV.ui.title(this, 180, 62, 'MONTH 1 OF 8', 8, '#00a6a6', { origin: 0.5, depth: 5 });

    this.px = RV.W / 2; this.targetX = this.px;
    this.player = RV.chars.sprite(this, this.px, 620, 'rhea_office').setDepth(20);
    this.invites = []; this.spawnT = 0.5; this.hits = 0; this.phase = 1; this.month = 1; this.monthT0 = 0; this.invul = 0;
    // the toxic stuff raining down on her desk
    this.INV = ['WORK = TRASH', 'CHATGPT IT', 'REDO IT. NOW', 'STAY LATE', 'WEEKEND WORK', 'NO LEAVE', 'WHO WROTE IT?', 'GOSSIP', 'CREDIT STOLEN', 'URGENT!!!', 'BLAME GAME', 'USELESS!!'];
    this.hud = RV.ui.hud(this, 'BIG RED BUTTON');
    this.hud.setLives(3, 3); this.hud.setInfo('Dodge the toxicity!'); this.hud.setTime(24);

    const move = (p) => { if (this.running && this.phase === 1 && p.isDown) this.targetX = p.x; };
    this.input.on('pointerdown', move); this.input.on('pointermove', move);
    this.keys = this.input.keyboard ? this.input.keyboard.addKeys('LEFT,RIGHT,SPACE') : null;

    // phase 2 state
    this.popups = []; this.holdId = null; this.prog = 0;
    this.input.on('pointerdown', (p) => {
      if (!this.running || this.phase !== 2) return;
      const pop = this.popups.slice().reverse().find((pp) => RV.inRect(p.x, p.y, pp.rect()));
      if (pop) { this.killPopup(pop); return; }
      if (RV.dist(p.x, p.y, 180, 400) < 80) this.holdId = p.id;
    });
    const release = (p) => { if (p.id === this.holdId) this.holdId = null; };
    this.input.on('pointerup', release); this.input.on('pointerupoutside', release);
  }

  tick(dt) {
    if (this.phase === 1) this.tick1(dt); else this.tick2(dt);
  }

  tick1(dt) {
    const T = 24;
    this.hud.setTime(T - this.elapsed);
    const m = Math.min(8, 1 + Math.floor(this.elapsed / 3));
    if (m !== this.month) { this.month = m; this.monthT.setText(`MONTH ${m} OF 8`); RV.audio.sfx('tick'); this.tweens.add({ targets: this.monthT, scale: { from: 1.6, to: 1 }, duration: 200 }); }
    if (this.elapsed >= T) { this.startPhase2(); return; }

    if (this.keys) { if (this.keys.LEFT.isDown) this.targetX -= 300 * dt; if (this.keys.RIGHT.isDown) this.targetX += 300 * dt; }
    this.targetX = RV.clamp(this.targetX, 20, RV.W - 20);
    const nx = this.px + (this.targetX - this.px) * Math.min(1, dt * 14);
    if (Math.abs(nx - this.px) > 0.5) { this.player.walk(true).setFlipX(nx < this.px); } else this.player.walk(false);
    this.px = nx; this.player.x = nx;
    this.invul -= dt; this.player.alpha = this.invul > 0 ? (Math.floor(this.elapsed * 12) % 2 ? 0.3 : 1) : 1;

    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnT = RV.lerp(0.7, 0.4, this.elapsed / T);
      const c = this.add.container(RV.rand(66, RV.W - 66), 70).setDepth(10);
      const g = this.add.graphics(); RV.ui.panelG(g, -62, -16, 124, 32, '#fff6e9', RV.COL.ink);
      g.fillStyle(RV.hex(RV.pick(['#e63946', '#c9184a', '#ff4d4d', '#6b5b7b'])), 1).fillRect(-58, -12, 5, 24);
      c.add([g, RV.ui.text(this, 4, 0, RV.pick(this.INV), 18, RV.COL.ink, { origin: 0.5 })]);
      c.vy = RV.rand(150, 230) + this.elapsed * 3;
      this.invites.push(c);
    }
    const pb = { x: this.px - 12, y: 580, w: 24, h: 40 };
    for (let i = this.invites.length - 1; i >= 0; i--) {
      const c = this.invites[i];
      c.y += c.vy * dt;
      if (this.invul <= 0 && RV.overlap(pb, { x: c.x - 58, y: c.y - 14, w: 116, h: 28 })) {
        this.hits++; this.invul = 1.2; this.hud.setLives(3 - this.hits, 3);
        RV.audio.sfx('hit'); RV.vibrate(80); this.shake(150, 0.012); this.flashRed();
        RV.ui.pop(this, this.px, 540, 'UGH :(', RV.COL.red);
        c.destroy(); this.invites.splice(i, 1);
        if (this.hits >= 3) { this.lose('The toxicity got to you. You are still at your desk.'); return; }
        continue;
      }
      if (c.y > RV.H + 30) { c.destroy(); this.invites.splice(i, 1); }
    }
  }

  startPhase2() {
    this.phase = 2; this.p2t = 0;
    this.invites.forEach((c) => this.tweens.add({ targets: c, alpha: 0, duration: 200, onComplete: () => c.destroy() }));
    this.invites = [];
    this.player.walk(false);
    this.tweens.add({ targets: this.player, x: 180, duration: 300 });
    this.monthT.setText('MONTH 8. ENOUGH.');
    this.hud.setInfo('HOLD the button!');
    this.btn = this.add.graphics().setDepth(15);
    this.btnLabel = RV.ui.title(this, 180, 400, 'RESIGN', 16, RV.COL.paper, { origin: 0.5, depth: 16, stroke: '#7a0010', strokeThickness: 4 });
    this.ring = this.add.graphics().setDepth(17);
    this.popT = 1.0;
    this.drawBtn(false);
    RV.audio.sfx('select');
  }

  drawBtn(pressed) {
    const g = this.btn; g.clear();
    g.fillStyle(0x1a1423, 1).fillCircle(180, 410, 78);
    g.fillStyle(0x7a0010, 1).fillCircle(180, 406, 72);
    g.fillStyle(pressed ? 0xc0001a : 0xff2b3b, 1).fillCircle(180, pressed ? 404 : 398, 68);
    g.fillStyle(0xffffff, 0.25).fillCircle(160, pressed ? 384 : 378, 18);
    this.btnLabel.y = pressed ? 404 : 398;
  }

  spawnPopup() {
    const lines = ['Are you SURE?', 'You can\'t leave ME with THEM!', 'They\'re all USELESS!!', 'I\'ll fire everyone else instead!',
      'Appraisal is next quarter!', 'Serve 3 months notice. MINIMUM.', 'Who will write the villas now?!', 'I\'M NOT CRYING. YOU\'RE CRYING.'];
    const x = RV.rand(110, 250), y = RV.rand(330, 470);
    const c = this.add.container(x, y).setDepth(30);
    const g = this.add.graphics(); RV.ui.panelG(g, -110, -36, 220, 72, '#fff6e9', RV.COL.ink);
    g.fillStyle(0x00a6a6, 1).fillRect(-106, -32, 212, 14);
    c.add([g, RV.ui.title(this, -100, -29, 'RADHA', 8, RV.COL.paper), RV.ui.title(this, 100, -29, 'X', 8, RV.COL.paper, { origin: [1, 0] }),
      RV.ui.text(this, 0, 10, RV.pick(lines), 20, RV.COL.ink, { origin: 0.5, align: 'center', wrap: 200 })]);
    c.rect = () => ({ x: c.x - 110, y: c.y - 36, w: 220, h: 72 });
    c.setScale(0); this.tweens.add({ targets: c, scale: 1, duration: 150, ease: 'Back.out' });
    RV.audio.sfx('pop');
    this.popups.push(c);
  }

  killPopup(c) {
    this.popups.splice(this.popups.indexOf(c), 1);
    RV.audio.sfx('blip');
    this.tweens.add({ targets: c, scale: 0, duration: 120, onComplete: () => c.destroy() });
  }

  tick2(dt) {
    const T = 18;
    this.p2t += dt;
    this.hud.setTime(T - this.p2t);
    if (this.p2t >= T) { this.lose('Radha locked the office door. You\'re still there.'); return; }

    this.popT -= dt;
    if (this.popT <= 0) { this.popT = RV.rand(1.0, 1.6); if (this.popups.length < 3) this.spawnPopup(); }

    let holding = false;
    if (this.holdId !== null) {
      const p = this.input.manager.pointers.find((pp) => pp.id === this.holdId);
      if (p && p.isDown && RV.dist(p.x, p.y, 180, 400) < 80 && !this.popups.some((pp) => RV.inRect(p.x, p.y, pp.rect()))) holding = true;
      else if (p && this.popups.some((pp) => RV.inRect(p.x, p.y, pp.rect()))) this.holdId = null;
    }
    if (this.keys && this.keys.SPACE.isDown && !this.popups.length) holding = true;
    if (holding) this.prog += dt / 4; else this.prog = Math.max(0, this.prog - dt * 0.2);
    this.drawBtn(holding);
    this.ring.clear();
    this.ring.lineStyle(8, 0xffd166, 1);
    this.ring.beginPath(); this.ring.arc(180, 406, 88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.prog, false); this.ring.strokePath();
    if (holding && Math.random() < 0.3) RV.vibrate(10);
    if (this.prog >= 1) {
      this.popups.forEach((c) => c.destroy()); this.popups = [];
      const stamp = this.add.container(180, 260).setDepth(60).setAngle(-10).setScale(3).setAlpha(0);
      const g = this.add.graphics(); g.lineStyle(6, 0x2e9e5b, 1).strokeRect(-150, -40, 300, 80);
      stamp.add([g, RV.ui.title(this, 0, 0, 'RESIGNATION\nACCEPTED', 16, '#2e9e5b', { origin: 0.5, align: 'center', lineSpacing: 8 })]);
      this.tweens.add({ targets: stamp, scale: 1, alpha: 1, duration: 250, ease: 'Cubic.in', onComplete: () => { RV.audio.sfx('stamp'); this.shake(200, 0.02); } });
      this.win('8 months is a long time. Phew.....');
    }
  }
});
