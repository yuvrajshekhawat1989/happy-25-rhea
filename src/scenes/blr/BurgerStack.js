// Level 6: catch falling burger layers in the right order. Build 3 before lunch break ends.
RV.register(class BurgerStack extends RV.Level {
  constructor() { super('BurgerStack'); }

  meta() {
    return {
      title: 'ECOWORLD BURGER',
      music: 'blr',
      bg: '#e9d8b4',
      how: 'Drag left and right to move the tray.\n\nCatch layers in order:\nCHICKEN > PICKLES > MAYO > TOP BUN\n\nWrong layer = strike. 3 strikes and you\'re out. Build 3 burgers before lunch ends.',
      intro: [
        ['', 'Ecoworld. Lunch break. A sacred ritual.'],
        ['rhea', '...why is the food court raining ingredients?', 'shocked'],
        ['', 'Don\'t question it. Stack it.'],
      ],
      outro: [
        ['rhea', 'Crispy. Crunchy. Perfect. This is what peace tastes like.', 'happy'],
        ['rhea', 'Same time tomorrow? Same time tomorrow.', 'determined'],
      ],
    };
  }

  build() {
    const INK = RV.INK;
    RV.art.make(this, 'bg_food', 180, 320, (p) => {
      p.r(0, 0, 180, 120, '#bfe3ff');
      for (let x = 0; x < 180; x += 20) { p.r(x, 0, 2, 120, '#8fb8d8'); }
      p.r(0, 40, 180, 2, '#8fb8d8'); p.r(0, 80, 180, 2, '#8fb8d8');
      p.r(0, 120, 180, 50, '#e2557a'); p.r(0, 120, 180, 6, '#ff7aa2');
      p.r(10, 132, 50, 14, '#fff6e9'); p.r(70, 132, 40, 14, '#ffd166'); p.r(120, 132, 50, 14, '#7ee0b0');
      p.r(0, 170, 180, 150, '#e9d8b4');
      for (let y = 170; y < 320; y += 16) for (let x = ((y / 16) % 2) * 16; x < 180; x += 32) p.r(x, y, 16, 16, '#dccaa4');
    });
    const layer = (key, fn) => RV.art.make(this, key, 28, 8, (p) => { fn(p); p.outline(INK); });
    layer('b_bun_bottom', (p) => { p.r(1, 2, 26, 5, '#e0a458'); p.r(0, 3, 28, 3, '#e0a458'); p.r(1, 6, 26, 1, '#b87a3a'); });
    layer('b_chicken', (p) => {
      p.r(0, 1, 28, 6, '#c8781e');
      for (let i = 0; i < 18; i++) p.px(RV.randi(0, 27), RV.randi(1, 6), RV.pick(['#e8a04a', '#9a5a14']));
      p.px(0, 1, '#00000000'); p.r(3, 0, 4, 1, '#c8781e'); p.r(14, 0, 6, 1, '#c8781e');
    });
    layer('b_pickles', (p) => { [4, 11, 18, 25].forEach((x) => { p.ellipse(x, 4, 3, 2, '#6aa84f'); p.px(x, 4, '#b6d7a8'); }); });
    layer('b_mayo', (p) => { p.r(1, 2, 26, 3, '#fff6e9'); [3, 9, 16, 22].forEach((x) => p.r(x, 5, 2, 2, '#fff6e9')); });
    layer('b_bun_top', (p) => {
      p.ellipse(14, 7, 13, 6, '#e0a458'); p.r(0, 7, 28, 1, '#e0a458');
      [[6, 4], [11, 3], [17, 3], [21, 5], [9, 6], [15, 5]].forEach(([x, y]) => p.px(x, y, '#fff6e9'));
      p.r(5, 2, 6, 1, '#f2c48a');
    });
    layer('b_lettuce', (p) => { for (let x = 0; x < 28; x++) p.r(x, 2 + Math.round(Math.sin(x * 0.9)), 1, 4, '#7ac74f'); });
    layer('b_tomato', (p) => { p.r(2, 2, 24, 4, '#e63946'); [6, 14, 22].forEach((x) => p.px(x, 3, '#ffd166')); });
    layer('b_onion', (p) => { [5, 14, 23].forEach((x) => { p.ellipse(x, 4, 4, 3, '#a05195'); p.ellipse(x, 4, 2, 1, '#e9d8f4'); }); });
    RV.art.make(this, 'tray', 36, 6, (p) => { p.r(0, 0, 36, 5, '#c0392b'); p.r(2, 1, 32, 3, '#e74c3c'); p.outline(INK); });

    RV.img(this, 0, 0, 'bg_food').setOrigin(0);
    RV.ui.title(this, 70, 270, 'FOOD COURT', 8, RV.COL.ink, { origin: 0.5 });
    RV.ui.title(this, 180, 270, 'POPEYES', 8, '#c0392b', { origin: 0.5 });

    this.ORDER = ['b_chicken', 'b_pickles', 'b_mayo', 'b_bun_top'];
    this.NAMES = { b_chicken: 'CHICKEN', b_pickles: 'PICKLES', b_mayo: 'MAYO', b_bun_top: 'TOP BUN' };
    this.DECOYS = ['b_lettuce', 'b_tomato', 'b_onion'];

    this.trayX = RV.W / 2; this.trayY = 610;
    this.tray = RV.img(this, this.trayX, this.trayY, 'tray').setDepth(20);
    this.stack = [];
    this.items = [];
    this.built = 0; this.strikes = 0; this.step = 0; this.timeLeft = 55; this.spawnT = 0.4;
    this.hud = RV.ui.hud(this, 'ECOWORLD BURGER');
    this.hud.setTime(this.timeLeft); this.hud.setLives(3, 3);
    this.newBurger();

    const move = (p) => { if (this.running && p.isDown) this.targetX = p.x; };
    this.input.on('pointerdown', move); this.input.on('pointermove', move);
    this.keys = this.input.keyboard ? this.input.keyboard.addKeys('LEFT,RIGHT') : null;
    this.targetX = this.trayX;
  }

  newBurger() {
    this.stack.forEach((s) => s.destroy());
    this.stack = [];
    this.step = 0;
    this.addLayer('b_bun_bottom');
    this.updateInfo();
  }

  addLayer(key) {
    const s = RV.img(this, this.trayX, this.trayY - 10 - this.stack.length * 12, key).setDepth(21 + this.stack.length);
    this.stack.push(s);
  }

  updateInfo() {
    this.hud.setInfo(`${this.built}/3  Next: ${this.NAMES[this.ORDER[this.step]] || "-"}`);
  }

  spawn() {
    const want = this.ORDER[this.step];
    let key;
    if (Math.random() < 0.42) key = want;
    else key = RV.pick(this.ORDER.filter((k) => k !== want).concat(this.DECOYS));
    const it = RV.img(this, RV.rand(40, RV.W - 40), 30, key).setDepth(30);
    it.kind = key; it.vy = RV.rand(130, 190) + this.built * 25;
    this.items.push(it);
  }

  tick(dt) {
    this.timeLeft -= dt;
    this.hud.setTime(this.timeLeft);
    if (this.timeLeft <= 0) { this.lose(`Lunch break's over. ${this.built}/3 burgers. Back to class, hungry.`); return; }

    if (this.keys) {
      if (this.keys.LEFT.isDown) this.targetX -= 320 * dt;
      if (this.keys.RIGHT.isDown) this.targetX += 320 * dt;
    }
    this.targetX = RV.clamp(this.targetX, 36, RV.W - 36);
    const nx = this.trayX + (this.targetX - this.trayX) * Math.min(1, dt * 18);
    const dx = nx - this.trayX; this.trayX = nx;
    this.tray.x = nx; this.stack.forEach((s) => { s.x += dx; });

    this.spawnT -= dt;
    if (this.spawnT <= 0) { this.spawnT = RV.rand(0.55, 0.85); this.spawn(); }

    const catchY = this.trayY - 10 - this.stack.length * 12;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.y += it.vy * dt;
      if (it.y >= catchY - 8 && it.y <= catchY + 8 && Math.abs(it.x - this.trayX) < 36) {
        this.items.splice(i, 1);
        if (it.kind === this.ORDER[this.step]) {
          it.destroy(); this.addLayer(it.kind); this.step++;
          RV.audio.sfx('coin');
          if (this.step >= this.ORDER.length) { this.completeBurger(); if (this.ended) return; }
          this.updateInfo();
        } else {
          this.strikes++; RV.audio.sfx('wrong'); RV.vibrate(60); this.flashRed();
          RV.ui.pop(this, it.x, it.y - 20, it.kind === 'b_lettuce' ? 'SALAD?!' : 'WRONG!', RV.COL.red, 16);
          this.hud.setLives(3 - this.strikes, 3);
          this.tweens.add({ targets: it, x: it.x + RV.rand(-120, 120), y: it.y - 80, angle: 360, alpha: 0, duration: 400, onComplete: () => it.destroy() });
          if (this.strikes >= 3) { this.lose('Three wrong layers. That\'s not a burger, that\'s a salad with trust issues.'); return; }
        }
        continue;
      }
      if (it.y > RV.H + 20) { it.destroy(); this.items.splice(i, 1); }
    }
  }

  completeBurger() {
    this.built++;
    RV.audio.sfx('win');
    RV.ui.pop(this, this.trayX, this.trayY - 90, 'BURGER ' + this.built + '!', RV.COL.gold, 16);
    RV.ui.burst(this, this.trayX, this.trayY - 50, 'star', 10, [0xffd166], { life: 500 });
    const old = this.stack; this.stack = [];
    old.forEach((s) => this.tweens.add({ targets: s, y: s.y - 300, alpha: 0, duration: 500, onComplete: () => s.destroy() }));
    if (this.built >= 3) { this.win(`3 burgers with ${Math.ceil(this.timeLeft)}s of lunch break left.`); return; }
    this.step = 0; this.addLayer('b_bun_bottom');
  }
});
