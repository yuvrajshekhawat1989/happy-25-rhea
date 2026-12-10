// Level 1: 3-lane runner from the hostel to class.
RV.register(class RaceToClass extends RV.Level {
  constructor() { super('RaceToClass'); }

  meta() {
    return {
      title: 'RACE TO CLASS',
      music: 'cbe',
      bg: '#5fae5f',
      how: 'Swipe left or right (or tap either side) to switch lanes.\n\nDodge cows, autos, dogs and puddles. Fries = speed boost.\n\n3 hits and you\'re out. Reach the university before the bell! (Track on the right.)',
      intro: [
        ['', 'Avinashilingam University for Women, Coimbatore.'],
        ['', 'It\'s the first day of college.'],
        ['rhea', 'It\'s 8:52. Attendance closes at 9.', 'shocked'],
        ['rhea', 'The hostel is a kilometre away and there are autos, cows on the road.', 'neutral'],
        ['rhea', 'Grab some fries on the way. GO GO GO!', 'determined'],
      ],
      outro: [
        ['prof', '{NAME}? ...Present.', 'neutral'],
        ['rhea', 'Present. Breathing. Mostly alive.', 'happy'],
        ['prof', 'Sit down before I change my mind.', 'neutral'],
      ],
    };
  }

  build() {
    const INK = RV.INK;
    RV.art.make(this, 'run_road', 180, 64, (p) => {
      p.r(0, 0, 180, 64, '#5fae5f');
      for (let i = 0; i < 30; i++) p.px(RV.randi(0, 18), RV.randi(0, 63), '#4c9a4c');
      for (let i = 0; i < 30; i++) p.px(RV.randi(161, 179), RV.randi(0, 63), '#4c9a4c');
      p.circle(9, 20, 7, '#3f8f4f'); p.circle(8, 18, 4, '#5fbf6a');
      p.circle(171, 50, 7, '#3f8f4f'); p.circle(170, 48, 4, '#5fbf6a');
      p.r(20, 0, 140, 64, '#6a6176');
      for (let i = 0; i < 40; i++) p.px(RV.randi(22, 157), RV.randi(0, 63), '#5e5569');
      p.r(20, 0, 2, 64, '#fff6e9'); p.r(158, 0, 2, 64, '#fff6e9');
      [66, 113].forEach((x) => { p.r(x, 4, 2, 20, '#ffd166'); p.r(x, 36, 2, 20, '#ffd166'); });
    });
    RV.art.make(this, 'ob_cow', 16, 15, (p) => {
      p.ellipse(8, 9, 7, 5, '#fff6e9'); p.r(3, 7, 3, 3, INK); p.r(10, 10, 3, 2, INK);
      p.r(5, 1, 6, 7, '#fff6e9'); p.px(4, 1, '#d9c9a0'); p.px(11, 1, '#d9c9a0'); p.px(3, 0, '#d9c9a0'); p.px(12, 0, '#d9c9a0');
      p.r(6, 6, 4, 2, '#f2a0a8'); p.px(6, 3, INK); p.px(9, 3, INK);
      p.outline(INK);
    });
    RV.art.make(this, 'ob_auto', 16, 19, (p) => {
      p.r(1, 0, 14, 5, '#222'); p.r(2, 5, 12, 10, '#ffd23f'); p.r(4, 6, 8, 4, '#9fd3ff');
      p.r(7, 11, 2, 2, '#fff6e9'); p.r(2, 14, 12, 1, '#555'); p.r(6, 15, 4, 4, '#222');
      p.outline(INK);
    });
    RV.art.make(this, 'ob_puddle', 20, 9, (p) => { p.ellipse(10, 4, 9, 3, '#5b8fd6'); p.r(4, 3, 5, 1, '#a8d4ff'); p.r(12, 5, 3, 1, '#a8d4ff'); });
    RV.art.make(this, 'ob_dog', 14, 11, (p) => {
      p.r(2, 4, 9, 4, '#a0522d'); p.r(9, 1, 4, 4, '#a0522d'); p.px(9, 0, '#6b3416'); p.px(12, 0, '#6b3416'); p.px(11, 2, INK);
      p.r(3, 8, 1, 3, '#a0522d'); p.r(9, 8, 1, 3, '#a0522d'); p.r(0, 3, 2, 1, '#a0522d');
      p.outline(INK);
    });
    // fries: red carton with golden sticks (speed boost)
    RV.art.make(this, 'ob_fries', 11, 13, (p) => {
      [[1, 1, 6], [3, 0, 7], [5, 1, 6], [7, 0, 7], [9, 2, 5], [2, 2, 5], [6, 2, 5], [8, 1, 6]].forEach(([x, y, h]) => p.r(x, y, 1, h, '#ffd23f'));
      p.r(1, 5, 9, 8, '#e63946'); p.r(0, 5, 11, 2, '#e63946'); p.r(3, 8, 5, 3, '#ffd166'); p.r(4, 9, 3, 1, '#e63946');
      p.outline(INK);
    });

    // University building: its bottom edge (the gate) is the finish line.
    RV.art.make(this, 'uni_gate', 180, 90, (p) => {
      p.r(0, 20, 180, 70, '#e9d8b4');
      p.r(0, 14, 180, 8, '#b5654a'); p.r(0, 12, 180, 2, '#8e4a36');
      for (let x = 6; x < 180; x += 16) { p.r(x, 30, 9, 12, '#7cc6ff'); p.r(x, 30, 9, 2, '#5b8fd6'); p.r(x, 50, 9, 12, '#7cc6ff'); p.r(x, 50, 9, 2, '#5b8fd6'); }
      // tower + clock
      p.r(74, 0, 32, 20, '#e9d8b4'); p.r(70, 0, 40, 3, '#b5654a'); p.circle(90, 10, 6, '#fff6e9'); p.line(90, 10, 90, 6, RV.INK); p.line(90, 10, 93, 10, RV.INK);
      // gate arch over the road
      p.r(56, 58, 68, 32, '#6b4226'); p.r(60, 62, 60, 28, '#2b2140');
      for (let x = 62; x < 120; x += 6) p.r(x, 62, 2, 28, '#8b8b9e');
      p.r(50, 50, 80, 9, '#c0392b'); p.r(52, 52, 76, 5, '#e2557a');
      p.r(20, 70, 6, 20, '#3f8f4f'); p.circle(23, 68, 7, '#5fbf6a'); p.r(154, 70, 6, 20, '#3f8f4f'); p.circle(157, 68, 7, '#5fbf6a');
      p.r(0, 89, 180, 1, RV.INK);
    });
    this.road = this.add.tileSprite(0, 0, 180, 320, 'run_road').setOrigin(0).setScale(2);
    this.gate = RV.img(this, 0, -400, 'uni_gate').setOrigin(0, 1).setDepth(15);
    this.gateLabel = RV.ui.title(this, RV.W / 2, -400, 'AVINASHILINGAM', 8, RV.COL.paper, { origin: 0.5, depth: 16 });
    this.LANES = [87, 180, 273];
    this.lane = 1;
    this.player = RV.chars.sprite(this, this.LANES[1], 590, 'rhea_cbe').setDepth(20).walk(true);
    this.hud = RV.ui.hud(this, 'RACE TO CLASS');
    this.goal = 1000; this.dist = 0; this.timeLeft = 50; this.hits = 0; this.maxHits = 3;
    this.boost = 0; this.stun = 0; this.invul = 0; this.spawnT = 0.8;
    this.obs = [];
    this.hud.setLives(this.maxHits, this.maxHits); this.hud.setTime(this.timeLeft);

    // Progress track on the right-hand grass: hostel (bottom) -> university (top).
    this.TRACK = { x: 341, top: 112, bottom: 560 };
    const T = this.TRACK, tg = this.add.graphics().setDepth(40);
    tg.fillStyle(0x1a1423, 0.45).fillRect(T.x - 14, T.top - 46, 28, T.bottom - T.top + 92);
    for (let y = T.top; y < T.bottom; y += 12) tg.fillStyle(0xfff6e9, 0.9).fillRect(T.x - 2, y, 4, 7);
    // mini university at the top
    tg.fillStyle(0xe9d8b4, 1).fillRect(T.x - 11, T.top - 30, 22, 18).fillStyle(0xb5654a, 1).fillRect(T.x - 12, T.top - 34, 24, 5);
    tg.fillStyle(0x2b2140, 1).fillRect(T.x - 4, T.top - 21, 8, 9).fillStyle(0xffd166, 1).fillRect(T.x - 1, T.top - 44, 2, 10).fillRect(T.x + 1, T.top - 44, 6, 4);
    // mini hostel at the bottom
    tg.fillStyle(0xf4a259, 1).fillRect(T.x - 9, T.bottom + 8, 18, 14).fillStyle(0x8e4a36, 1).fillTriangle(T.x - 12, T.bottom + 9, T.x + 12, T.bottom + 9, T.x, T.bottom - 2);
    RV.ui.title(this, T.x, T.top - 54, 'UNI', 8, RV.COL.gold, { origin: 0.5, depth: 41, stroke: RV.COL.ink, strokeThickness: 3 });
    this.marker = this.add.container(T.x, T.bottom).setDepth(42);
    const mg = this.add.graphics();
    mg.fillStyle(0x1a1423, 1).fillCircle(0, 0, 9).fillStyle(0xff7aa2, 1).fillCircle(0, 0, 7).fillStyle(0x2a1a17, 1).fillRect(-5, -6, 10, 4);
    this.marker.add(mg);
    this.updateProgress();
    RV.ui.swipe(this, (dir, p) => {
      if (!this.running) return;
      if (dir === 'tap' && p) dir = p.x < this.player.x ? 'left' : 'right';
      if (dir === 'left') this.lane = Math.max(0, this.lane - 1);
      if (dir === 'right') this.lane = Math.min(2, this.lane + 1);
      if (dir === 'left' || dir === 'right') RV.audio.sfx('blip');
    }, () => this.running);
  }

  updateProgress() {
    const T = this.TRACK, f = RV.clamp(this.dist / this.goal, 0, 1);
    this.marker.y = RV.lerp(T.bottom, T.top, f);
    const left = Math.max(0, Math.ceil(this.goal - this.dist));
    this.hud.setInfo(left > 0 ? `${left}m to university` : 'Made it!');
    // gate scrolls in once it's within a screen's distance
    const gy = 590 - (this.goal - this.dist) * 12;
    this.gate.y = gy; this.gateLabel.y = gy - 70;
  }

  spawn() {
    const prog = this.dist / this.goal;
    const lanes = RV.shuffle([0, 1, 2]);
    const n = (prog > 0.3 && Math.random() < 0.35) ? 2 : 1;
    const types = ['ob_cow', 'ob_auto', 'ob_puddle', 'ob_dog'];
    for (let i = 0; i < n; i++) {
      const key = RV.pick(types);
      const o = RV.img(this, this.LANES[lanes[i]], -40, key).setDepth(10);
      o.kind = key; this.obs.push(o);
    }
    if (Math.random() < 0.18) {
      const c = RV.img(this, this.LANES[lanes[2]], -90, 'ob_fries').setDepth(10);
      c.kind = 'fries'; this.obs.push(c);
    }
  }

  tick(dt) {
    this.timeLeft -= dt;
    this.hud.setTime(this.timeLeft);
    if (this.timeLeft <= 0) { this.lose('The bell rang. Attendance closed without you.'); return; }

    this.boost -= dt; this.stun -= dt; this.invul -= dt;
    const spd = this.stun > 0 ? 9 : (this.boost > 0 ? 32 : 23); // metres per second
    const K = 12; // pixels per metre
    this.dist = Math.min(this.goal, this.dist + spd * dt);
    this.updateProgress();
    this.road.tilePositionY -= (spd * K * dt) / 2;

    const tx = this.LANES[this.lane];
    this.player.x += (tx - this.player.x) * Math.min(1, dt * 16);
    this.player.alpha = this.invul > 0 ? (Math.floor(this.elapsed * 12) % 2 ? 0.3 : 1) : 1;
    this.player.anims.timeScale = spd / 20;

    this.spawnT -= dt;
    // no new obstacles in the last stretch, so the run-up to the gate is clear
    if (this.spawnT <= 0 && this.goal - this.dist > 75) { this.spawnT = RV.lerp(1.05, 0.55, this.dist / this.goal); this.spawn(); }

    const pb = { x: this.player.x - 12, y: this.player.y - 34, w: 24, h: 30 };
    for (let i = this.obs.length - 1; i >= 0; i--) {
      const o = this.obs[i];
      o.y += spd * K * dt;
      const ob = { x: o.x - o.displayWidth / 2 + 4, y: o.y - o.displayHeight / 2 + 4, w: o.displayWidth - 8, h: o.displayHeight - 8 };
      if (RV.overlap(pb, ob)) {
        if (o.kind === 'fries') {
          this.boost = 3; RV.audio.sfx('coin'); RV.ui.pop(this, o.x, o.y, 'FRIES! BOOST!', RV.COL.gold);
          o.destroy(); this.obs.splice(i, 1); continue;
        }
        if (this.invul <= 0) {
          this.hits++; this.stun = 1.0; this.invul = 1.3;
          RV.audio.sfx('hit'); RV.vibrate(80); this.shake(150, 0.012); this.flashRed();
          this.hud.setLives(this.maxHits - this.hits, this.maxHits);
          RV.ui.pop(this, this.player.x, this.player.y - 60, o.kind === 'ob_cow' ? 'MOO!' : o.kind === 'ob_puddle' ? 'SPLASH!' : 'OUCH!', RV.COL.red);
          o.destroy(); this.obs.splice(i, 1);
          if (this.hits >= this.maxHits) { this.lose('Too many collisions. You limped back to the hostel and slept through first period.'); return; }
          continue;
        }
      }
      if (o.y > RV.H + 60) { o.destroy(); this.obs.splice(i, 1); }
    }

    if (this.dist >= this.goal) {
      this.obs.forEach((o) => o.destroy()); this.obs = [];
      this.tweens.add({ targets: this.player, y: 560, alpha: 0, duration: 500 });
      this.win(`Reached the university with ${this.timeLeft.toFixed(1)}s to spare.`);
    }
  }

  onEnd() { this.player.walk(false); }
});
