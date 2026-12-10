// Level 4: Frogger-style crossing of Bangalore traffic to reach Christ University on day one.
// (Scene key stays 'SilkBoard' so saved progress keeps working.)
RV.register(class SilkBoard extends RV.Level {
  constructor() { super('SilkBoard'); }

  meta() {
    return {
      title: 'FIRST DAY AT CHRIST',
      music: 'blr',
      bg: '#3a3550',
      how: 'Tap to hop forward. Swipe left/right to sidestep, swipe down to step back.\n\nAutos, buses and bikes do NOT stop.\n\n3 lives. Reach the Christ University gate before time runs out.',
      intro: [
        ['', 'Bangalore. New city, new university, same old you.'],
        ['rhea', 'First day at Christ University! I just have to get across this road.', 'happy'],
        ['rhea', 'It\'s Bangalore traffic. How bad can it be?', 'determined'],
        ['', 'It was bad.'],
      ],
      outro: [
        ['friend', 'Heyyy, you made it! Okay, we\'re best friends now. For the next two years, at least.', 'happy'],
        ['friend', 'Oh, and I\'ll totally make you a cute little photo album for your birthday.', 'happy'],
        ['friend', 'Then I\'ll ditch you for some random guys for attention. Nothing personal, haha!', 'happy'],
        ['rhea', 'Bitch.', 'determined'],
      ],
    };
  }

  rowY(k) { return 600 - k * 44; }

  build() {
    const INK = RV.INK;
    this.ROAD = { 1: 1, 2: 1, 3: 1, 5: 1, 6: 1, 7: 1, 9: 1, 10: 1 };
    RV.art.make(this, 'bg_silk', 180, 320, (p) => {
      p.grad(0, 0, 180, 47, ['#7cc6ff', '#bfe3ff']);
      // uni building
      p.r(20, 14, 140, 34, '#e9d8b4'); p.r(16, 10, 148, 6, '#b5654a');
      for (let x = 28; x < 152; x += 14) p.r(x, 20, 8, 10, '#7cc6ff');
      p.r(78, 30, 24, 18, '#6b4226');
      for (let k = 0; k <= 11; k++) {
        const top = 289 - 22 * k;
        if (this.ROAD[k]) {
          p.r(0, top, 180, 22, '#4a4458');
          for (let i = 0; i < 20; i++) p.px(RV.randi(0, 179), top + RV.randi(0, 21), '#423c4f');
          if (this.ROAD[k + 1]) for (let x = 4; x < 180; x += 16) p.r(x, top, 8, 1, '#fff6e9');
        } else if (k === 0 || k === 11) {
          p.r(0, top, 180, 22, '#c9b99a');
          for (let x = 0; x < 180; x += 10) p.r(x, top, 1, 22, '#b3a382');
          p.r(0, top + 10, 180, 1, '#b3a382');
        } else {
          p.r(0, top, 180, 22, '#5fae5f'); p.r(0, top, 180, 2, '#fff6e9'); p.r(0, top + 20, 180, 2, '#fff6e9');
          for (let x = 10; x < 180; x += 40) { p.circle(x, top + 10, 6, '#3f8f4f'); p.circle(x - 2, top + 8, 3, '#5fbf6a'); }
        }
      }
      p.r(0, 311, 180, 9, '#5fae5f');
    });
    RV.art.make(this, 'v_auto', 20, 16, (p) => {
      p.r(3, 0, 14, 5, '#222'); p.r(2, 5, 17, 8, '#2e9e5b'); p.r(2, 5, 17, 2, '#ffd23f'); p.r(6, 6, 7, 4, '#9fd3ff');
      p.r(17, 8, 2, 2, '#fff6e9'); p.r(3, 12, 4, 4, '#222'); p.r(14, 12, 4, 4, '#222');
      p.outline(INK);
    });
    RV.art.make(this, 'v_car', 26, 14, (p) => {
      p.r(1, 6, 24, 6, '#e8e8e8'); p.r(6, 1, 13, 6, '#e8e8e8'); p.r(8, 2, 4, 4, '#9fd3ff'); p.r(13, 2, 5, 4, '#9fd3ff');
      p.r(23, 7, 2, 2, '#ffd166'); p.r(4, 11, 5, 3, '#222'); p.r(17, 11, 5, 3, '#222');
      p.outline(INK);
    });
    RV.art.make(this, 'v_bus', 56, 20, (p) => {
      p.r(0, 1, 56, 15, '#c0392b'); p.r(0, 11, 56, 2, '#fff6e9');
      for (let x = 4; x < 50; x += 8) p.r(x, 4, 6, 5, '#9fd3ff');
      p.r(50, 3, 5, 8, '#9fd3ff'); p.r(6, 15, 7, 5, '#222'); p.r(42, 15, 7, 5, '#222');
      p.outline(INK);
    });
    RV.art.make(this, 'v_bike', 16, 15, (p) => {
      p.circle(3, 11, 2, '#222'); p.circle(12, 11, 2, '#222'); p.r(4, 8, 8, 2, '#555');
      p.r(6, 2, 4, 6, '#ff9f1c'); p.r(6, 0, 4, 3, '#ffd166'); p.r(10, 4, 3, 1, '#c68863');
      p.outline(INK);
    });
    RV.img(this, 0, 0, 'bg_silk').setOrigin(0);
    RV.ui.title(this, RV.W / 2, 50, 'CHRIST UNIVERSITY', 8, '#6b4226', { origin: 0.5 });

    const LANES = [
      { k: 1, dir: 1, speed: 70, key: 'v_auto', n: 3 },
      { k: 2, dir: -1, speed: 115, key: 'v_car', n: 3 },
      { k: 3, dir: 1, speed: 50, key: 'v_bus', n: 2 },
      { k: 5, dir: -1, speed: 85, key: 'v_auto', n: 3 },
      { k: 6, dir: 1, speed: 150, key: 'v_bike', n: 3 },
      { k: 7, dir: -1, speed: 60, key: 'v_bus', n: 2 },
      { k: 9, dir: 1, speed: 105, key: 'v_car', n: 3 },
      { k: 10, dir: -1, speed: 80, key: 'v_auto', n: 3 },
    ];
    const tints = [0xff7aa2, 0x7cc6ff, 0xffd166, 0xb9a3ff, 0xffffff, 0x7ee0b0];
    this.vehicles = [];
    LANES.forEach((L) => {
      const span = RV.W + 140;
      const gap = span / L.n;
      for (let i = 0; i < L.n; i++) {
        const v = RV.img(this, -70 + i * gap + RV.rand(0, gap * 0.4), this.rowY(L.k) + 4, L.key).setDepth(10 + L.k);
        v.setFlipX(L.dir < 0); v.lane = L; v.setOrigin(0.5, 0.5);
        if (L.key === 'v_car') v.setTint(RV.pick(tints));
        this.vehicles.push(v);
      }
    });

    this.row = 0; this.col = RV.W / 2;
    this.player = RV.chars.sprite(this, this.col, this.rowY(0) + 18, 'rhea_blr').setDepth(30);
    this.lives = 3; this.timeLeft = 45; this.invul = 0; this.hopping = false;
    this.hud = RV.ui.hud(this, 'FIRST DAY AT CHRIST');
    this.hud.setLives(3, 3); this.hud.setTime(this.timeLeft); this.hud.setInfo('Reach Christ!');
    RV.ui.swipe(this, (dir) => {
      if (!this.running || this.hopping) return;
      if (dir === 'tap' || dir === 'up') this.hop(1, 0);
      else if (dir === 'down') this.hop(-1, 0);
      else if (dir === 'left') this.hop(0, -44);
      else if (dir === 'right') this.hop(0, 44);
    }, () => this.running);
  }

  hop(dr, dx) {
    const nr = RV.clamp(this.row + dr, 0, 11);
    const nc = RV.clamp(this.col + dx, 22, RV.W - 22);
    if (nr === this.row && nc === this.col) return;
    this.row = nr; this.col = nc; this.hopping = true;
    RV.audio.sfx('jump');
    this.player.walk(true);
    this.tweens.add({
      targets: this.player, x: nc, y: this.rowY(nr) + 18, duration: 110, ease: 'Quad.out',
      onComplete: () => { this.hopping = false; this.player.walk(false); },
    });
    if (dx) this.player.setFlipX(dx < 0);
  }

  tick(dt) {
    this.timeLeft -= dt;
    this.hud.setTime(this.timeLeft);
    if (this.timeLeft <= 0) { this.lose('Time\'s up. You\'re still standing on the median, contemplating life.'); return; }
    this.invul -= dt;
    this.player.alpha = this.invul > 0 ? (Math.floor(this.elapsed * 12) % 2 ? 0.3 : 1) : 1;

    const W = RV.W;
    this.vehicles.forEach((v) => {
      v.x += v.lane.dir * v.lane.speed * dt;
      const half = v.displayWidth / 2;
      if (v.lane.dir > 0 && v.x - half > W + 20) {
        const others = this.vehicles.filter((o) => o.lane === v.lane && o !== v);
        const minX = Math.min(...others.map((o) => o.x - o.displayWidth / 2), W);
        v.x = Math.min(-half - 20, minX - half - RV.rand(60, 150));
      } else if (v.lane.dir < 0 && v.x + half < -20) {
        const others = this.vehicles.filter((o) => o.lane === v.lane && o !== v);
        const maxX = Math.max(...others.map((o) => o.x + o.displayWidth / 2), 0);
        v.x = Math.max(W + half + 20, maxX + half + RV.rand(60, 150));
      }
    });

    if (this.row === 11 && !this.hopping) { this.win(`Made it to Christ University with ${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left. Legendary.`); return; }

    if (this.ROAD[this.row] && this.invul <= 0) {
      const pb = { x: this.player.x - 10, y: this.rowY(this.row) - 14, w: 20, h: 28 };
      for (const v of this.vehicles) {
        if (v.lane.k !== this.row) continue;
        const vb = { x: v.x - v.displayWidth / 2 + 4, y: v.y - v.displayHeight / 2 + 2, w: v.displayWidth - 8, h: v.displayHeight - 4 };
        if (RV.overlap(pb, vb)) { this.hit(); break; }
      }
    }
  }

  hit() {
    this.lives--; this.invul = 1.5;
    RV.audio.sfx('hit'); RV.vibrate(100); this.shake(200, 0.015); this.flashRed();
    RV.ui.pop(this, this.player.x, this.player.y - 60, RV.pick(['HONK!', 'BEEP BEEP!', 'OI!', 'PAAAM!']), RV.COL.red, 16);
    this.hud.setLives(this.lives, 3);
    if (this.lives <= 0) { this.lose('Bangalore traffic won this round. It usually does.'); return; }
    this.tweens.killTweensOf(this.player);
    this.hopping = false; this.row = 0; this.col = RV.W / 2;
    this.player.setPosition(this.col, this.rowY(0) + 18);
  }
});
