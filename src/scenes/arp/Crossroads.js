// Story: three paths, every sign says "???", all of them lead to the same hill.
RV.register(class Crossroads extends RV.Story {
  constructor() { super('Crossroads'); }

  build() {
    RV.audio.music('finale');
    RV.art.make(this, 'bg_cross', 180, 320, (p) => {
      p.grad(0, 0, 180, 140, ['#2b1d4a', '#7a3b6b', '#ff8f6b', '#ffd18a']);
      p.circle(90, 128, 18, '#ffe66d');
      for (let x = 0; x < 180; x++) { const h = 120 - 14 * Math.sin(x * 0.05 + 1) - 6 * Math.sin(x * 0.17); p.r(x, h, 1, 200, '#6b4c9a'); }
      for (let x = 0; x < 180; x++) { const h = 140 - 8 * Math.sin(x * 0.07); p.r(x, h, 1, 200, '#3d5a80'); }
      p.r(0, 150, 180, 170, '#5fae5f');
      for (let i = 0; i < 160; i++) p.px(RV.randi(0, 179), RV.randi(152, 319), RV.pick(['#4c9a4c', '#6fbf6f']));
      // three diverging paths
      for (let y = 160; y < 320; y++) {
        const t = (y - 160) / 160;
        const w = 4 + t * 10;
        [-60, 0, 60].forEach((dx) => p.r(90 + dx * (1 - t) - w / 2, y, w, 1, '#d8c7a8'));
      }
    });
    RV.art.make(this, 'bg_hill', 180, 320, (p) => {
      p.grad(0, 0, 180, 220, ['#2b1d4a', '#6b3b7a', '#e2557a', '#ff9a62', '#ffd18a']);
      for (let i = 0; i < 40; i++) p.px(RV.randi(0, 179), RV.randi(0, 80), '#fff6e9');
      p.circle(120, 196, 24, '#ffe66d');
      for (let x = 0; x < 180; x++) { const h = 200 - 16 * Math.sin(x * 0.04 + 2) - 5 * Math.sin(x * 0.2); p.r(x, h, 1, 200, '#5d4a8a'); }
      for (let x = 0; x < 180; x++) { const h = 236 - 30 * Math.exp(-((x - 70) * (x - 70)) / 1800); p.r(x, h, 1, 200, '#2f6b4f'); }
      // prayer flags
      const cols = ['#7cc6ff', '#fff6e9', '#ff4d4d', '#5fd068', '#ffd166'];
      for (let i = 0; i < 14; i++) { const x = 20 + i * 7, y = 150 + Math.round(Math.sin(i * 0.4) * 3) + i; p.r(x, y, 5, 6, cols[i % 5]); }
      p.line(20, 150, 118, 164, '#1a1423');
    });
    this.bg = RV.img(this, 0, 0, 'bg_cross').setOrigin(0);
    this.signs = [-120, 0, 120].map((dx) => {
      const c = this.add.container(180 + dx * 0.6, 380);
      const g = this.add.graphics();
      g.fillStyle(0x6b4226, 1).fillRect(-4, 0, 8, 60);
      RV.ui.panelG(g, -40, -26, 80, 32, '#d8a35a', RV.COL.ink);
      c.add([g, RV.ui.title(this, 0, -10, '???', 8, RV.COL.ink, { origin: 0.5 })]);
      c.dx = dx;
      return c;
    });
    this.rhea = RV.chars.sprite(this, 180, 620, 'rhea_arp').setScale(3).setDepth(10);
  }

  async play(id) {
    await this.say([
      ['', 'Three paths. No map. Every sign says the same thing.'],
      ['rhea', 'Of course they do.', 'neutral'],
    ]);
    if (!this.alive(id)) return;
    // pick a path
    const choice = await new Promise((resolve) => {
      const hint = RV.ui.title(this, 180, 470, 'PICK A PATH. ANY PATH.', 8, RV.COL.paper, { origin: 0.5, stroke: RV.COL.ink, strokeThickness: 4 });
      this.tweens.add({ targets: hint, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });
      const zones = this.signs.map((s) => this.add.zone(s.x, 420, 110, 260).setInteractive());
      zones.forEach((z, i) => z.on('pointerdown', () => { zones.forEach((zz) => zz.destroy()); hint.destroy(); RV.audio.sfx('select'); resolve(i); }));
    });
    if (!this.alive(id)) return;
    const s = this.signs[choice];
    this.rhea.walk(true).setFlipX(s.dx < 0);
    await this.tween({ targets: this.rhea, x: s.x, y: 400, scale: 2, duration: 1800, ease: 'Sine.inOut' });
    if (!this.alive(id)) return;
    this.cameras.main.fadeOut(500, 255, 209, 138);
    await this.wait(600);
    if (!this.alive(id)) return;
    this.signs.forEach((sg) => sg.destroy());
    this.bg.setTexture('bg_hill');
    this.rhea.walk(false).setFlipX(true).setScale(4).setPosition(230, 500);
    this.young = RV.chars.sprite(this, 120, 500, 'rhea_young').setScale(4);
    this.cameras.main.fadeIn(800, 255, 209, 138);
    await this.wait(900);
    if (!this.alive(id)) return;
    await this.say([
      ['', 'Every path led to the same hill.'],
      ['rhea_young', '...Are you me?', 'shocked'],
      ['rhea', 'Twenty-five-year-old you. Hi.', 'happy'],
      ['rhea_young', 'So... did we figure it out? What we\'re supposed to do?', 'neutral'],
      ['rhea', 'Honestly? Not yet.', 'neutral'],
      ['rhea_young', 'Oh.', 'sad'],
      ['rhea', 'But listen. You\'re going to live in three cities. Earn two degrees.', 'happy'],
      ['rhea', 'You\'ll write for a living. Make a home. Paint. Teach a room full of kids who think you\'re better than Google.', 'happy'],
      ['rhea', 'And you\'ll walk away from things that don\'t fit. That\'s not being lost. That\'s paying attention.', 'determined'],
      ['rhea', 'You won\'t always know what\'s next. That\'s okay. A blank page was never your enemy.', 'neutral'],
      ['rhea', 'Be as kind to yourself as you were to every kid in that classroom.', 'happy'],
      ['rhea_young', 'So... we\'re okay?', 'sad'],
      ['rhea', 'We\'re doing better than we think.', 'happy'],
    ]);
    if (!this.alive(id)) return;
    this.tweens.add({ targets: this.young, x: 200, alpha: 0, duration: 1200 });
    this.rhea.setFlipX(false);
    await this.wait(1300);
    if (!this.alive(id)) return;
    this.next();
  }
});
