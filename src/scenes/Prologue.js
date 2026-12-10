// The bedroom in Arunachal. Shared: the post-credits scene in Cake.js comes back to this room.
RV.bedroomArt = (scene) =>
  RV.art.make(scene, 'bg_bedroom', 180, 320, (p) => {
    p.r(0, 0, 180, 210, '#c9b6e4');
    p.dither(0, 0, 180, 210, '#bba5da', 0);
    p.r(0, 200, 180, 10, '#8e6fb8');
    // window with hills at sunrise
    p.r(96, 36, 64, 70, '#fff6e9');
    p.grad(100, 40, 56, 62, ['#ffd1a8', '#ffb38a', '#ff8fa3']);
    for (let x = 100; x < 156; x++) { const h = 84 - 8 * Math.sin(x * 0.12) - 4 * Math.sin(x * 0.3); p.r(x, h, 1, 102 - h, '#5d6fa3'); }
    for (let x = 100; x < 156; x++) { const h = 92 - 5 * Math.sin(x * 0.2 + 2); p.r(x, h, 1, 102 - h, '#2f6b4f'); }
    p.r(127, 40, 2, 62, '#fff6e9'); p.r(100, 70, 56, 2, '#fff6e9');
    p.r(92, 104, 72, 4, '#8b5a2b');
    // shelf + books
    p.r(14, 70, 56, 4, '#8b5a2b');
    ['#ff7aa2', '#7cc6ff', '#ffd166', '#7ee0b0', '#b9a3ff', '#ff9f1c', '#e2557a'].forEach((c, i) => p.r(16 + i * 7, 52 + (i % 2) * 3, 6, 18 - (i % 2) * 3, c));
    p.r(60, 60, 6, 10, '#5fbf6a'); p.r(59, 66, 8, 4, '#c0392b');
    // poster
    p.r(20, 110, 34, 44, '#fff6e9'); p.grad(22, 112, 30, 40, ['#7cc6ff', '#ffd166']); p.circle(37, 128, 6, '#ff7aa2');
    // floor
    p.r(0, 210, 180, 110, '#a0704a');
    for (let y = 214; y < 320; y += 10) p.r(0, y, 180, 1, '#8b5e3c');
    for (let y = 210; y < 320; y += 20) for (let x = (y / 2) % 40; x < 180; x += 40) p.r(x, y, 1, 10, '#8b5e3c');
    // bed
    p.r(8, 176, 76, 40, '#6b4226'); p.r(10, 170, 72, 28, '#fff6e9'); p.r(10, 184, 72, 16, '#ff7aa2');
    p.r(12, 172, 18, 10, '#ffffff'); p.r(8, 160, 6, 56, '#6b4226');
    // rug
    p.ellipse(120, 262, 46, 16, '#7ee0b0'); p.ellipse(120, 262, 38, 11, '#5fbf9a');
  });

RV.register(class Prologue extends RV.Story {
  constructor() { super('Prologue'); }

  build() {
    RV.audio.music('arp');
    RV.bedroomArt(this);
    RV.img(this, 0, 0, 'bg_bedroom').setOrigin(0);
    this.rhea = RV.chars.sprite(this, 230, 470, 'rhea').setScale(4);
    this.phone = RV.img(this, 120, 380, 'phone').setScale(3);
  }

  async play(id) {
    await this.wait(500);
    // phone buzzing with birthday texts
    const msgs = ['HAPPY BDAY!!!', '25?!?!', 'party when??'];
    const bubbles = [];
    for (let i = 0; i < msgs.length; i++) {
      if (!this.alive(id)) return;
      RV.audio.sfx('pop');
      this.tweens.add({ targets: this.phone, angle: { from: -8, to: 8 }, duration: 60, yoyo: true, repeat: 3, onComplete: () => this.phone.setAngle(0) });
      const b = this.add.container(RV.W / 2, 110 + i * 54);
      const g = this.add.graphics(); RV.ui.panelG(g, -150, -20, 300, 42, RV.COL.paper, RV.COL.ink);
      const t = RV.ui.text(this, -136, -12, msgs[i], 22, RV.COL.ink);
      b.add([g, t]); b.alpha = 0;
      bubbles.push(b);
      this.tweens.add({ targets: b, alpha: 1, x: { from: RV.W / 2 + 40, to: RV.W / 2 }, duration: 250 });
      await this.wait(650);
    }
    if (!this.alive(id)) return;
    await this.say([
      ['', '11 December, Arunachal Pradesh.'],
      ['rhea', 'Twenty-five. I can\'t believe I\'ve turned 25!!', 'shocked'],
      ['rhea', 'Why is time moving so fast? I\'m yet to figure out what I want to do.', 'neutral'],
    ]);
    if (!this.alive(id)) return;
    bubbles.forEach((b) => this.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }));
    await this.phoneSequence(id);
    if (!this.alive(id)) return;
    this.next();
  }

  // Rhea picks up her phone, unlocks it, and gets pulled into the screen.
  async phoneSequence(id) {
    const CX = RV.W / 2, CY = 290, S = 8;      // phone centre + scale when held up
    const dim = this.add.rectangle(0, 0, RV.W, RV.H, 0x1a1423, 0).setOrigin(0).setDepth(5);
    this.phone.setDepth(10);
    this.tween({ targets: dim, fillAlpha: 0.55, duration: 500 });
    await this.tween({ targets: this.phone, x: CX, y: CY, scale: S, angle: 0, duration: 600, ease: 'Back.out' });
    if (!this.alive(id)) return;

    // lock screen drawn over the phone's screen area (texture screen = x1..9, y2..13)
    const left = CX - 5 * S, top = CY - 8 * S;
    const scr = { x: left + 1 * S, y: top + 2 * S, w: 8 * S, h: 11 * S };
    const lock = this.add.container(0, 0).setDepth(11);
    const lg = this.add.graphics();
    lg.fillStyle(0x2b1d4a, 1).fillRect(scr.x, scr.y, scr.w, scr.h);
    lg.fillStyle(0xffd166, 1).fillRect(CX - 7, scr.y + scr.h - 30, 14, 11);     // padlock body
    lg.lineStyle(3, 0xffd166, 1).strokeRect(CX - 4, scr.y + scr.h - 38, 8, 9);  // shackle
    lock.add([lg,
      RV.ui.title(this, CX, scr.y + 18, '00:00', 8, RV.COL.paper, { origin: 0.5 }),
      RV.ui.text(this, CX, scr.y + 36, '11 DEC', 18, RV.COL.pink, { origin: 0.5 }),
    ]);
    await this.tap('TAP TO UNLOCK', 560);
    if (!this.alive(id)) return;

    // unlock: lock screen slides up, screen glows
    RV.audio.sfx('select');
    await this.tween({ targets: lock, y: -scr.h, alpha: 0, duration: 300, ease: 'Cubic.in' });
    lock.destroy();
    const glow = this.add.rectangle(CX, scr.y + scr.h / 2, scr.w, scr.h, 0xfff6e9, 1).setDepth(11).setAlpha(0);
    const swirl = this.add.graphics().setDepth(12);
    this.tween({ targets: glow, alpha: 1, duration: 500 });
    const spin = { a: 0 };
    this.tweens.add({
      targets: spin, a: Math.PI * 8, duration: 1600, repeat: -1, onUpdate: () => {
        swirl.clear();
        for (let i = 0; i < 6; i++) {
          const r = 6 + i * 6, a = spin.a + i * 0.9;
          swirl.lineStyle(3, [0xff7aa2, 0xb9a3ff, 0x7cc6ff][i % 3], 1);
          swirl.beginPath(); swirl.arc(CX, CY, r, a, a + Math.PI * 1.2); swirl.strokePath();
        }
      },
    });
    RV.audio.sfx('whoosh');
    await this.wait(300);
    if (!this.alive(id)) return;

    // the phone starts tugging at her
    this.rhea.setDepth(13);
    const tug = this.tweens.add({ targets: this.rhea, x: this.rhea.x - 6, angle: -6, duration: 90, yoyo: true, repeat: -1 });
    await this.say([['rhea', 'What\'s happening?! Why am I going into this phone?!', 'shocked']]);
    if (!this.alive(id)) return;
    tug.stop(); this.rhea.setAngle(0);

    // Rhea gets pulled in
    this.rhea.setDepth(13);
    RV.ui.burst(this, CX, CY, 'spark', 24, [0xffd166, 0xff7aa2, 0xffffff], { life: 900, maxSpeed: 160, depth: 14 });
    this.tweens.add({ targets: this.rhea, angle: 720, duration: 1100, ease: 'Cubic.in' });
    await this.tween({ targets: this.rhea, x: CX, y: CY + 20, scale: 0, duration: 1100, ease: 'Cubic.in' });
    if (!this.alive(id)) return;
    RV.audio.sfx('plane');
    this.tweens.add({ targets: swirl, alpha: 0, duration: 300 });
    this.tweens.add({ targets: glow, scale: 9, duration: 500, ease: 'Cubic.in' });
    await this.tween({ targets: this.phone, scale: 40, duration: 500, ease: 'Cubic.in' });
    this.cameras.main.flash(400, 255, 246, 233);
    await this.wait(400);
  }
});
