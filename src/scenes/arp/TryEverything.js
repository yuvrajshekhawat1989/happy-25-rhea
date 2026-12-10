// Level 13: five 8-second microgames. Pass at least 3 of 5.
RV.register(class TryEverything extends RV.Level {
  constructor() { super('TryEverything'); }

  meta() {
    return {
      title: 'TRY EVERYTHING',
      music: 'arp',
      bg: '#2b2140',
      how: 'Five hobbies, 8 seconds each. Each one tells you what to do.\n\nPOTTERY / GUITAR / BAKING / GARDENING / YOGA\n\nPass at least 3 of 5.',
      intro: [
        ['', 'Painting was nice. But what else is out there?'],
        ['rhea', 'New plan: try EVERYTHING.', 'determined'],
        ['', 'Everything?'],
        ['rhea', 'Pottery. Guitar. Baking. Gardening. Yoga. One of them has to stick.', 'happy'],
      ],
      outro: [
        ['rhea', 'Some stuck. Some didn\'t. Turns out that\'s how you find out.', 'neutral'],
        ['', 'The cake was edible. That\'s growth.'],
      ],
    };
  }

  build() {
    this.GAMES = ['pottery', 'guitar', 'baking', 'garden', 'yoga'];
    this.LABEL = { pottery: 'SHAPE THE POT!', guitar: 'STRUM ON THE BEAT!', baking: 'STOP IN THE GREEN!', garden: 'WATER ALL 3 PLANTS!', yoga: 'KEEP YOUR BALANCE!' };
    this.HINT = { pottery: 'Tap fast!', guitar: 'Tap when a note hits the line', baking: 'Tap to stop the needle', garden: 'Drag the can over each pot', yoga: 'Tap the side she leans AWAY from' };
    this.gi = -1; this.passes = 0; this.layer = null; this.state = 'idle';
    this.hud = RV.ui.hud(this, 'TRY EVERYTHING');
    this.hud.setInfo('Passed 0/5'); this.hud.setTime(8);
    this.results = this.GAMES.map((g, i) => RV.ui.title(this, 60 + i * 60, 620, '?', 8, RV.COL.grey, { origin: 0.5, depth: 52 }));
    this.timerBar = RV.ui.meter(this, 20, 52, 320, 8, RV.COL.gold);

    this.input.on('pointerdown', (p) => { if (this.running && this.state === 'play' && this.onDown) this.onDown(p); });
    this.input.on('pointermove', (p) => { if (this.running && this.state === 'play' && this.onMove) this.onMove(p); });
    this.input.on('pointerup', (p) => { if (this.running && this.state === 'play' && this.onUp) this.onUp(p); });
  }

  begin() { this.nextGame(); }

  clearLayer() {
    if (this.layer) this.layer.destroy(true);
    this.layer = this.add.container(0, 0);
    this.onDown = this.onMove = this.onUp = null; this.mg = {};
  }

  async nextGame() {
    this.gi++;
    if (this.gi >= this.GAMES.length) {
      if (this.passes >= 3) this.win(`Passed ${this.passes}/5. Some hobbies stuck. That's the point.`);
      else this.lose(`Passed ${this.passes}/5. You needed 3. Try everything... again.`);
      return;
    }
    const id = this.runId;
    this.clearLayer();
    this.state = 'intro';
    const name = this.GAMES[this.gi];
    const t1 = RV.ui.title(this, 180, 260, this.LABEL[name], 16, RV.COL.gold, { origin: 0.5, align: 'center', wrap: 320, stroke: RV.COL.ink, strokeThickness: 6 });
    const t2 = RV.ui.text(this, 180, 310, this.HINT[name], 24, RV.COL.paper, { origin: 0.5 });
    this.layer.add([t1, t2]);
    t1.setScale(0); this.tweens.add({ targets: t1, scale: 1, duration: 250, ease: 'Back.out' });
    RV.audio.sfx('select');
    await new Promise((r) => this.time.delayedCall(1300, r));
    if (id !== this.runId || !this.running) return;
    this.clearLayer();
    this.mgTime = 8; this.state = 'play';
    this['setup_' + name]();
  }

  finishGame(pass) {
    if (this.state !== 'play') return;
    this.state = 'result';
    if (pass) this.passes++;
    this.hud.setInfo(`Passed ${this.passes}/5`);
    this.results[this.gi].setText(pass ? 'OK' : 'X').setColor(pass ? RV.COL.mint : RV.COL.red);
    RV.audio.sfx(pass ? 'coin' : 'wrong');
    const t = RV.ui.title(this, 180, 140, pass ? 'OOH... MAYBE!' : 'NOT YOUR THING.\nNEXT!', 16, pass ? RV.COL.mint : RV.COL.pink,
      { origin: 0.5, align: 'center', stroke: RV.COL.ink, strokeThickness: 6, lineSpacing: 8, depth: 60 });
    this.layer.add(t);
    this.time.delayedCall(1200, () => { if (this.running) this.nextGame(); });
  }

  tick(dt) {
    if (this.state !== 'play') return;
    this.mgTime -= dt;
    this.hud.setTime(this.mgTime); this.timerBar.set(this.mgTime / 8);
    const name = this.GAMES[this.gi];
    if (this['tick_' + name]) this['tick_' + name](dt);
    if (this.state === 'play' && this.mgTime <= 0) this['timeout_' + name]();
  }

  // ── POTTERY: tap 26 times ───────────────────────────────────────
  setup_pottery() {
    const g = this.add.graphics(); this.layer.add(g);
    this.mg = { taps: 0, need: 26, g, spin: 0 };
    this.onDown = () => { this.mg.taps++; RV.audio.sfx('blip'); if (this.mg.taps >= this.mg.need) this.finishGame(true); };
  }
  tick_pottery(dt) {
    const m = this.mg, g = m.g; m.spin += dt * (4 + m.taps * 0.5);
    const h = 20 + (m.taps / m.need) * 150, w = 70 - (m.taps / m.need) * 20;
    g.clear();
    g.fillStyle(0x6b4226, 1).fillRect(80, 470, 200, 30); g.fillStyle(0x8b5a2b, 1).fillEllipse(180, 470, 200, 30);
    g.lineStyle(3, 0x6b4226, 1).lineBetween(180 + Math.cos(m.spin) * 90, 470 + Math.sin(m.spin) * 12, 180 - Math.cos(m.spin) * 90, 470 - Math.sin(m.spin) * 12);
    g.fillStyle(0xc8794a, 1).fillRect(180 - w / 2, 465 - h, w, h);
    g.fillStyle(0xe09060, 1).fillRect(180 - w / 2 + 6, 465 - h, 8, h);
    g.fillStyle(0xa0582e, 1).fillEllipse(180, 465 - h, w, 14);
  }
  timeout_pottery() { this.finishGame(false); }

  // ── GUITAR: hit 3 of 5 notes on the line ───────────────────────
  setup_guitar() {
    const g = this.add.graphics(); this.layer.add(g);
    this.mg = { g, notes: [0.9, 2.2, 3.4, 4.7, 5.9].map((t) => ({ t, x: null, done: false })), hits: 0, misses: 0, lineX: 90, el: 0 };
    this.onDown = () => {
      const m = this.mg;
      const n = m.notes.find((nn) => !nn.done && nn.x !== null && Math.abs(nn.x - m.lineX) < 30);
      if (n) { n.done = true; n.hit = true; m.hits++; RV.audio.sfx('coin'); RV.ui.pop(this, m.lineX, 300, 'STRUM!', RV.COL.gold); }
      else { m.misses++; RV.audio.sfx('wrong'); }
      if (m.hits >= 3) this.finishGame(true);
    };
  }
  tick_guitar(dt) {
    const m = this.mg, g = m.g; m.el += dt;
    g.clear();
    g.fillStyle(0x8b5a2b, 1).fillRect(0, 330, RV.W, 70);
    for (let i = 0; i < 6; i++) g.fillStyle(0xd8d0c0, 1).fillRect(0, 336 + i * 11, RV.W, 2);
    g.fillStyle(0xffd166, 1).fillRect(m.lineX - 3, 320, 6, 90);
    m.notes.forEach((n) => {
      n.x = m.lineX + (n.t - m.el) * 160;
      if (!n.done && n.x < m.lineX - 32) { n.done = true; n.hit = false; }
      if (!n.done && n.x < RV.W + 20) { g.fillStyle(0xff7aa2, 1).fillCircle(n.x, 365, 18); g.fillStyle(0xffffff, 0.5).fillCircle(n.x - 5, 360, 5); }
    });
    if (m.notes.every((n) => n.done) && m.hits < 3) this.finishGame(false);
  }
  timeout_guitar() { this.finishGame(this.mg.hits >= 3); }

  // ── BAKING: stop the needle in the green zone ──────────────────
  setup_baking() {
    const g = this.add.graphics(); this.layer.add(g);
    this.layer.add(RV.ui.title(this, 180, 250, 'OVEN TEMP', 8, RV.COL.paper, { origin: 0.5 }));
    const zone = RV.rand(110, 230);
    this.mg = { g, x: 40, dir: 1, zone, zw: 46, pause: 0 };
    this.onDown = () => {
      const m = this.mg; if (m.pause > 0) return;
      if (Math.abs(m.x - m.zone) <= m.zw / 2) { RV.ui.pop(this, m.x, 300, 'PERFECT!', RV.COL.mint); this.finishGame(true); }
      else { m.pause = 0.6; RV.audio.sfx('wrong'); RV.ui.pop(this, m.x, 300, m.x < m.zone ? 'RAW' : 'BURNT', RV.COL.red); }
    };
  }
  tick_baking(dt) {
    const m = this.mg, g = m.g;
    if (m.pause > 0) m.pause -= dt; else { m.x += m.dir * 400 * dt; if (m.x > 320) { m.x = 320; m.dir = -1; } if (m.x < 40) { m.x = 40; m.dir = 1; } }
    g.clear();
    g.fillStyle(0x2b2140, 1).fillRect(30, 270, 300, 50);
    g.fillStyle(0xff7aa2, 1).fillRect(40, 280, 280, 30);
    g.fillStyle(0x7ee0b0, 1).fillRect(m.zone - m.zw / 2, 280, m.zw, 30);
    g.fillStyle(0xfff6e9, 1).fillRect(m.x - 3, 264, 6, 62);
    // oven
    g.fillStyle(0x8b8b9e, 1).fillRect(100, 380, 160, 130); g.fillStyle(0x1a1423, 1).fillRect(115, 410, 130, 80);
    g.fillStyle(0xff9f1c, 0.4 + 0.3 * Math.sin(this.elapsed * 10)).fillRect(115, 470, 130, 20);
    g.fillStyle(0xe0a458, 1).fillEllipse(180, 455, 70, 26);
  }
  timeout_baking() { this.finishGame(false); }

  // ── GARDEN: hold the can over each pot until full ──────────────
  setup_garden() {
    const g = this.add.graphics(); this.layer.add(g);
    this.mg = { g, pots: [90, 180, 270].map((x) => ({ x, fill: 0 })), can: { x: 180, y: 250 }, down: false };
    this.onDown = (p) => { this.mg.down = true; this.mg.can.x = p.x; this.mg.can.y = Math.min(p.y, 380); };
    this.onMove = (p) => { if (p.isDown) { this.mg.can.x = p.x; this.mg.can.y = Math.min(p.y, 380); } };
    this.onUp = () => { this.mg.down = false; };
  }
  tick_garden(dt) {
    const m = this.mg, g = m.g;
    g.clear();
    m.pots.forEach((pt) => {
      if (m.down && Math.abs(m.can.x - pt.x) < 34) pt.fill = Math.min(1, pt.fill + dt / 0.9);
      g.fillStyle(0xb5654a, 1).fillRect(pt.x - 26, 480, 52, 40); g.fillStyle(0x8e4a36, 1).fillRect(pt.x - 30, 474, 60, 10);
      const h = 10 + pt.fill * 60;
      g.fillStyle(0x3f8f4f, 1).fillRect(pt.x - 3, 474 - h, 6, h);
      if (pt.fill > 0.4) g.fillStyle(0x5fbf6a, 1).fillEllipse(pt.x - 12, 474 - h * 0.6, 20, 10).fillEllipse(pt.x + 12, 474 - h * 0.7, 20, 10);
      if (pt.fill >= 1) g.fillStyle(0xff7aa2, 1).fillCircle(pt.x, 474 - h, 10).fillStyle(0xffd166, 1).fillCircle(pt.x, 474 - h, 4);
      g.fillStyle(0x1a1423, 1).fillRect(pt.x - 26, 530, 52, 8); g.fillStyle(0x7cc6ff, 1).fillRect(pt.x - 26, 530, 52 * pt.fill, 8);
    });
    const c = m.can;
    g.fillStyle(0x7cc6ff, 1).fillRect(c.x - 24, c.y - 20, 40, 30); g.fillStyle(0x5b8fd6, 1).fillRect(c.x + 14, c.y - 14, 22, 6);
    if (m.down) for (let i = 0; i < 6; i++) g.fillStyle(0x9fd3ff, 1).fillRect(c.x + 30 + RV.rand(-6, 6) - 34, c.y + 20 + ((this.elapsed * 300 + i * 30) % 120), 3, 6);
    if (m.pots.every((pt) => pt.fill >= 1)) this.finishGame(true);
  }
  timeout_garden() { this.finishGame(false); }

  // ── YOGA: keep the tilt within 45 degrees for 8 seconds ────────
  setup_yoga() {
    const s = RV.chars.sprite(this, 180, 500, 'rhea_arp').setScale(5).setOrigin(0.5, 1);
    const g = this.add.graphics(); this.layer.add([g, s]);
    g.fillStyle(0x7ee0b0, 1).fillRect(100, 500, 160, 10);
    this.mg = { s, ang: RV.pick([-6, 6]), vel: 0, push: 0 };
    this.onDown = (p) => { this.mg.vel += (p.x < 180 ? -1 : 1) * 55; RV.audio.sfx('blip'); };
  }
  tick_yoga(dt) {
    const m = this.mg;
    m.vel += m.ang * 2.2 * dt + RV.rand(-40, 40) * dt;   // gravity pulls further the more she leans
    m.vel *= 0.985;
    m.ang += m.vel * dt;
    m.s.setAngle(m.ang);
    if (Math.abs(m.ang) > 45) { m.s.setAngle(m.ang > 0 ? 80 : -80); RV.ui.pop(this, 180, 320, 'THUD', RV.COL.red, 16); this.finishGame(false); }
  }
  timeout_yoga() { this.finishGame(true); }
});
