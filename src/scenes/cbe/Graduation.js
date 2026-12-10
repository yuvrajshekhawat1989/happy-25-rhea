// Story: convocation day, cap toss, and the "so what next?" question.
RV.register(class Graduation extends RV.Story {
  constructor() { super('Graduation'); }

  build() {
    RV.audio.music('cbe');
    RV.art.make(this, 'bg_stage', 180, 320, (p) => {
      p.r(0, 0, 180, 320, '#3a1f3d');
      for (let x = 0; x < 180; x += 10) { p.r(x, 0, 6, 200, '#8e2c3f'); p.r(x + 6, 0, 4, 200, '#6e1f30'); }
      p.r(0, 0, 180, 18, '#b23a48'); for (let x = 0; x < 180; x += 12) p.ellipse(x + 6, 18, 6, 4, '#b23a48');
      p.r(30, 40, 120, 22, '#ffd166'); p.r(32, 42, 116, 18, '#fff6e9');
      p.r(0, 200, 180, 30, '#8b5a2b'); p.r(0, 200, 180, 3, '#b07a3a');
      for (let x = 0; x < 180; x += 18) p.r(x, 203, 1, 27, '#6b4226');
      p.r(0, 230, 180, 90, '#2b1a2e');
      for (let y = 240; y < 320; y += 22) for (let x = 4; x < 180; x += 14) { p.circle(x + 5, y, 4, '#4a2a4a'); p.r(x, y + 4, 11, 8, '#4a2a4a'); }
    });
    RV.img(this, 0, 0, 'bg_stage').setOrigin(0);
    RV.ui.title(this, RV.W / 2, 102, 'CONVOCATION', 8, '#8e2c3f', { origin: 0.5 });
    this.rhea = RV.chars.sprite(this, RV.W / 2, 420, 'rhea_grad').setScale(5);
    // Grandpa and Grandma in the front row of the audience (they stand up and cheer after the cap toss)
    this.grandpa = RV.chars.sprite(this, 70, 466, 'grandpa').setScale(3).setDepth(5);
    this.grandma = RV.chars.sprite(this, 290, 466, 'grandma').setScale(3).setDepth(5);
    this.fam = [this.grandpa, this.grandma];
    this.fam.forEach((s) => s.setAlpha(0));
  }

  async play(id) {
    await this.say([
      ['', 'Convocation day. Coimbatore.'],
      ['rhea', 'I did it. I actually graduated.', 'happy'],
    ]);
    if (!this.alive(id)) return;
    await this.tap('TAP TO THROW YOUR CAP', 560);
    if (!this.alive(id)) return;
    const cap = RV.img(this, RV.W / 2, 300, 'cap').setScale(4).setDepth(30);
    this.rhea.setTexture(RV.chars.tex(this, 'rhea_cbe'), 0);
    RV.audio.sfx('whoosh');
    this.tweens.add({ targets: cap, angle: 720, duration: 1400 });
    await this.tween({ targets: cap, y: 40, duration: 700, ease: 'Cubic.out' });
    RV.audio.sfx('win');
    RV.ui.burst(this, RV.W / 2, 60, 'dot', 60, [0xff7aa2, 0xffd166, 0x7ee0b0, 0x7cc6ff, 0xb9a3ff], { gravity: 300, life: 1800, maxSpeed: 260, scale: 3 });
    await this.tween({ targets: cap, y: 700, duration: 900, ease: 'Cubic.in' });
    if (!this.alive(id)) return;
    // grandparents stand up in the audience and cheer
    this.fam.forEach((s, i) => {
      const y = s.y;
      this.tweens.add({ targets: s, alpha: 1, y: { from: y + 24, to: y }, duration: 350, delay: i * 150, ease: 'Back.out' });
      this.tweens.add({ targets: s, y: y - 10, duration: 140, delay: 500 + i * 150, yoyo: true, repeat: 2, ease: 'Quad.out' });
    });
    await this.wait(1300);
    if (!this.alive(id)) return;
    await this.say([
      ['grandma', 'Where\'s your degree?', 'neutral'],
      ['rhea', 'Oh, I\'ll collect that on some random Monday in 2026.', 'happy'],
      ['grandma', 'So what next? What are you going to do?', 'neutral'],
      ['rhea', 'It\'s time for...', 'determined'],
      ['rhea', '...another Lit degree!', 'happy'],
      ['grandma', 'Christ!', 'shocked'],
      ['rhea', 'Exactly!', 'happy'],
      ['rhea', '...from Christ University!', 'happy'],
    ]);
    if (!this.alive(id)) return;
    this.next();
  }
});
