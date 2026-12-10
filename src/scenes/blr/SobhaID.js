// Story: first job as a content writer at Sobha.
RV.register(class SobhaID extends RV.Story {
  constructor() { super('SobhaID'); }

  build() {
    RV.audio.music('office');
    RV.art.make(this, 'bg_lobby', 180, 320, (p) => {
      p.grad(0, 0, 180, 200, ['#e8eef5', '#cfd9e6']);
      for (let x = 10; x < 180; x += 40) { p.r(x, 20, 28, 120, '#9fc5e8'); p.r(x + 13, 20, 2, 120, '#e8eef5'); p.r(x, 78, 28, 2, '#e8eef5'); }
      p.r(0, 200, 180, 120, '#b8b0a0');
      for (let y = 200; y < 320; y += 20) for (let x = ((y / 20) % 2) * 20; x < 180; x += 40) p.r(x, y, 20, 20, '#a8a090');
      p.r(14, 150, 20, 50, '#3f8f4f'); p.r(18, 190, 12, 12, '#8b5a2b'); p.circle(24, 150, 10, '#5fbf6a');
      p.r(146, 150, 20, 50, '#3f8f4f'); p.r(150, 190, 12, 12, '#8b5a2b'); p.circle(156, 150, 10, '#5fbf6a');
      p.r(50, 170, 80, 30, '#6b4226'); p.r(50, 170, 80, 4, '#8b5a2b');
    });
    RV.img(this, 0, 0, 'bg_lobby').setOrigin(0);
    this.hr = RV.chars.sprite(this, 180, 340, 'hr').setScale(4);
    this.coworker = RV.chars.sprite(this, 70, 420, 'coworker').setScale(4).setAlpha(0);
    this.radha = RV.chars.sprite(this, RV.W + 60, 420, 'manager').setScale(4).setFlipX(true);

    // ID card
    const c = this.add.container(180, 900).setDepth(20);
    const g = this.add.graphics();
    RV.ui.panelG(g, -110, -150, 220, 300, '#fff6e9', RV.COL.ink);
    g.fillStyle(RV.hex('#00a6a6'), 1).fillRect(-106, -146, 212, 50);
    g.fillStyle(RV.hex('#f7d6e0'), 1).fillRect(-50, -86, 100, 100);
    g.fillStyle(RV.hex(RV.COL.ink), 1);
    for (let i = 0; i < 30; i++) { const w = RV.pick([2, 2, 4]); g.fillRect(-70 + i * 5, 110, w, 26); }
    const portrait = this.add.image(0, -36, RV.chars.portrait(this, 'rhea'), 1).setScale(2);
    c.add([
      g, portrait,
      RV.ui.title(this, 0, -122, 'SOBHA', 16, '#fff6e9', { origin: 0.5 }),
      RV.ui.title(this, 0, 36, '{NAME}', 16, RV.COL.ink, { origin: 0.5 }),
      RV.ui.title(this, 0, 62, 'CONTENT WRITER', 8, '#00a6a6', { origin: 0.5 }),
      RV.ui.text(this, 0, 86, 'EMP ID: 2-5-0-0-1', 18, '#6b5b7b', { origin: 0.5 }),
    ]);
    this.card = c;
  }

  async play(id) {
    await this.say([
      ['', 'Degree number two: done. Time for a real job.'],
      ['hr', 'Welcome to Sobha! You\'re our new content writer.', 'happy'],
    ]);
    if (!this.alive(id)) return;
    RV.audio.sfx('whoosh');
    await this.tween({ targets: this.card, y: 300, duration: 600, ease: 'Back.out' });
    RV.audio.sfx('coin');
    await this.wait(600);
    if (!this.alive(id)) return;
    await this.say([
      ['rhea', 'I get paid... to WRITE?', 'shocked'],
      ['hr', 'About premium homes. Luxury villas. "Elevated living." Real estate copy.', 'neutral'],
      ['rhea', 'I can make a home sound like poetry.', 'determined'],
      ['hr', 'Great. Your manager will take it from here. Good... luck.', 'sad'],
    ]);
    if (!this.alive(id)) return;

    // Radha storms in; the HR person quietly escapes
    this.tweens.add({ targets: this.card, y: 900, duration: 400, ease: 'Cubic.in' });
    this.tweens.add({ targets: this.hr, x: -60, duration: 700 });
    this.hr.walk(true).setFlipX(true);
    this.tweens.add({ targets: this.coworker, alpha: 1, duration: 300 });
    this.radha.walk(true);
    RV.audio.sfx('stamp');
    await this.tween({ targets: this.radha, x: 250, duration: 500, ease: 'Cubic.out' });
    this.radha.walk(false);
    this.cameras.main.shake(200, 0.01);
    if (!this.alive(id)) return;
    await this.say([
      ['manager', '{NAME}!! My new writer! My FAVOURITE. My ONLY favourite.', 'happy'],
      ['manager', 'YOU. Yes, you. Your villa copy is TRASH. Absolute trash. Do it again.', 'determined'],
      ['coworker', 'But... you approved it yesterday?', 'sad'],
      ['manager', 'YESTERDAY I WAS A DIFFERENT PERSON!!', 'shocked'],
    ]);
    if (!this.alive(id)) return;
    this.tweens.add({ targets: this.radha, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 5, onComplete: () => this.radha.setAngle(0) });
    await this.say([
      ['manager', '...Not you, darling. You are perfect. Everyone ELSE here is useless.', 'happy'],
      ['coworker', '(whispering) Just ChatGPT everything. Nobody puts their heart into it here. Nobody survives that way.', 'neutral'],
      ['rhea', '...What did I just walk into?', 'shocked'],
      ['manager', 'First deadline is in an hour! Chop chop!', 'determined'],
    ]);
    if (!this.alive(id)) return;
    this.next();
  }
});
