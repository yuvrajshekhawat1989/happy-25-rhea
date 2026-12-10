// Level 8: tap the next word of the article; avoid jargon; swipe away chat pings.
RV.register(class DeadlineTyper extends RV.Level {
  constructor() { super('DeadlineTyper'); }

  meta() {
    return {
      title: 'DEADLINE TYPER',
      music: 'office',
      bg: '#cfd9e6',
      how: 'Tap the bubble with the NEXT word of your copy (shown in [brackets]).\n\nWrong word: -3s. Jargon or "just ChatGPT it": -5s.\n\nOffice chat pings block the screen. Tap or swipe them away.\n\nFinish before the deadline.',
      intro: [
        ['', 'Sobha. Week one. The deadline is in an hour. The office is... a lot.'],
        ['manager', 'Premium villa copy. By EOD. And do NOT let THEM help you. Their work is TRASH.', 'determined'],
        ['coworker', 'Psst. Just ChatGPT it. That\'s what we all do. She can\'t tell anyway.', 'neutral'],
        ['rhea', 'No. I\'m writing this one myself. With my heart.', 'determined'],
      ],
      outro: [
        ['manager', 'PERFECT. You see, everyone? THIS is writing. The rest of you are GARBAGE.', 'shocked'],
        ['coworker', '...', 'sad'],
        ['rhea', 'Thanks...? I think?', 'neutral'],
      ],
    };
  }

  build() {
    // 28 words: long enough that finishing is a race (it used to end with ~28s to spare)
    this.WORDS = 'Wake up to skyline views from a home crafted for the way you love to live. Every room is filled with light and every evening ends in calm.'.split(' ');
    this.JARGON = ['JUST CHATGPT IT', 'AI WILL WRITE IT', 'SYNERGY', 'CIRCLE BACK', 'QUICK CALL?', 'PER MY LAST EMAIL', 'COPY-PASTE IT', 'BANDWIDTH'];
    this.PINGS = ['Radha: who wrote this TRASH??', 'Radha: not you {NAME}. everyone else.', 'Team: just use chatgpt lol', 'Radha: SEND IT. NOW.',
      'Team: is she ok??', 'Radha: why is this team so USELESS', 'Team: copy-paste from the AI, nobody checks', 'Client: make it feel more premium',
      'Radha: I SAID PREMIUM', 'HR: mandatory fun at 4pm'];
    RV.art.make(this, 'bg_office', 180, 320, (p) => {
      p.r(0, 0, 180, 320, '#cfd9e6');
      p.dither(0, 0, 180, 320, '#c4cfdd', 0);
      p.r(6, 24, 168, 96, '#2b2140'); p.r(9, 27, 162, 90, '#fff6e9');
      p.r(70, 120, 40, 6, '#2b2140'); p.r(56, 126, 68, 3, '#2b2140');
    });
    RV.img(this, 0, 0, 'bg_office').setOrigin(0);
    this.docText = this.add.text(26, 62, '', { fontFamily: RV.FONT_BODY, fontSize: '22px', color: '#2b2140', wordWrap: { width: 300 }, lineSpacing: -2 }).setDepth(5);
    RV.ui.title(this, 26, 58 - 4, 'PREMIUM_VILLAS_FINAL_v7.docx', 8, '#8b8b9e').setDepth(5).setY(56);
    this.docText.setY(70);
    this.area = { x: 10, y: 270, w: 340, h: 360 };

    this.idx = 0; this.timeLeft = 60; this.bubbles = []; this.pings = []; this.pingT = 5;
    this.hud = RV.ui.hud(this, 'DEADLINE TYPER');
    this.hud.setTime(this.timeLeft); this.hud.setInfo('Words: 0/' + this.WORDS.length);
    this.renderDoc();

    let down = null;
    this.input.on('pointerdown', (p) => { down = this.running ? { x: p.x, y: p.y } : null; });
    this.input.on('pointerup', (p) => {
      if (!down || !this.running) return;
      const d = down; down = null;
      const swipe = Math.hypot(p.x - d.x, p.y - d.y) > 30;
      const ping = this.pings.slice().reverse().find((pg) => RV.inRect(d.x, d.y, pg.rect()));
      if (ping) { this.dismissPing(ping, p.x - d.x); return; }
      if (swipe) return;
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        if (RV.inRect(d.x, d.y, { x: b.x - b.w / 2 - 6, y: b.y - 22, w: b.w + 12, h: 44 })) { this.tapBubble(b); return; }
      }
    });
  }

  renderDoc() {
    // done words solid, next word marked with [ ], rest faded with underscores
    const parts = this.WORDS.map((w, i) => (i < this.idx ? w : i === this.idx ? '[' + w + ']' : w.replace(/./g, '_')));
    this.docText.setText(parts.join(' '));
  }

  begin() { this.refill(); }

  makeBubble(text, kind) {
    const w = Math.max(64, text.length * 10 + 24);
    const c = this.add.container(0, 0).setDepth(20);
    const g = this.add.graphics();
    const fill = kind === 'jargon' ? '#ffb3c6' : '#fff6e9';
    RV.ui.panelG(g, -w / 2, -20, w, 40, fill, RV.COL.ink);
    c.add([g, RV.ui.text(this, 0, 0, text, 22, kind === 'jargon' ? '#c9184a' : RV.COL.ink, { origin: 0.5 })]);
    c.w = w; c.text = text; c.kind = kind;
    let tries = 0;
    do {
      c.x = RV.rand(this.area.x + w / 2, this.area.x + this.area.w - w / 2);
      c.y = RV.rand(this.area.y + 24, this.area.y + this.area.h - 24);
      tries++;
    } while (tries < 20 && this.bubbles.some((b) => Math.abs(b.x - c.x) < (b.w + w) / 2 + 6 && Math.abs(b.y - c.y) < 48));
    const a = RV.rand(0, Math.PI * 2), s = RV.rand(18, 40);
    c.vx = Math.cos(a) * s; c.vy = Math.sin(a) * s;
    c.setScale(0); this.tweens.add({ targets: c, scale: 1, duration: 180, ease: 'Back.out' });
    this.bubbles.push(c);
    return c;
  }

  refill() {
    this.bubbles.forEach((b) => b.destroy());
    this.bubbles = [];
    const next = this.WORDS[this.idx];
    this.makeBubble(next, 'next');
    const others = RV.shuffle(this.WORDS.filter((w) => w.toLowerCase() !== next.toLowerCase())).slice(0, 3);
    others.forEach((w) => this.makeBubble(w, 'word'));
    RV.shuffle(this.JARGON).slice(0, 3).forEach((w) => this.makeBubble(w, 'jargon'));   // 3 traps on screen
  }

  tapBubble(b) {
    if (b.text === this.WORDS[this.idx]) {
      RV.audio.sfx('type'); RV.audio.sfx('coin');
      this.idx++;
      this.renderDoc();
      this.hud.setInfo('Words: ' + this.idx + '/' + this.WORDS.length);
      if (this.idx >= this.WORDS.length) { this.bubbles.forEach((x) => x.destroy()); this.bubbles = []; this.win(`Submitted with ${Math.ceil(this.timeLeft)}s to spare. That villa has never sounded more premium.`); return; }
      this.refill();
    } else if (b.kind === 'jargon') {
      this.timeLeft -= 5; RV.audio.sfx('wrong'); this.flashRed(); RV.vibrate(60);
      RV.ui.pop(this, b.x, b.y - 20, b.text + '?! -5s', RV.COL.red);
      this.removeBubble(b);
    } else {
      this.timeLeft -= 3; RV.audio.sfx('wrong'); RV.vibrate(40);
      RV.ui.pop(this, b.x, b.y - 20, 'WRONG WORD -3s', RV.COL.red);
      this.tweens.add({ targets: b, x: b.x + 6, duration: 40, yoyo: true, repeat: 2 });
    }
  }

  removeBubble(b) {
    this.bubbles.splice(this.bubbles.indexOf(b), 1);
    this.tweens.add({ targets: b, scale: 0, duration: 120, onComplete: () => b.destroy() });
  }

  spawnPing() {
    const y = RV.rand(this.area.y + 50, this.area.y + this.area.h - 60);
    const c = this.add.container(RV.W + 170, y).setDepth(40);
    const g = this.add.graphics(); RV.ui.panelG(g, -165, -40, 330, 80, '#2b2140', '#7cc6ff');
    const txt = RV.pick(this.PINGS);
    c.add([g,
      RV.ui.title(this, -150, -26, 'NEW MESSAGE', 8, '#7cc6ff'),
      RV.ui.text(this, -150, -10, txt, 22, RV.COL.paper, { wrap: 290 }),
      RV.ui.title(this, 150, -26, 'X', 8, RV.COL.pink, { origin: [1, 0] })]);
    c.rect = () => ({ x: c.x - 165, y: c.y - 40, w: 330, h: 80 });
    this.tweens.add({ targets: c, x: RV.W / 2, duration: 220, ease: 'Back.out' });
    RV.audio.sfx('pop'); RV.vibrate(30);
    this.pings.push(c);
  }

  dismissPing(pg, dx) {
    this.pings.splice(this.pings.indexOf(pg), 1);
    RV.audio.sfx('whoosh');
    this.tweens.add({ targets: pg, x: dx < 0 ? -200 : RV.W + 200, alpha: 0, duration: 200, onComplete: () => pg.destroy() });
  }

  tick(dt) {
    // pings make time pass faster: you're distracted
    this.timeLeft -= dt * (this.pings.length ? 1.6 : 1);
    this.hud.setTime(this.timeLeft);
    if (this.timeLeft <= 0) { this.lose('Deadline missed. Radha is screaming. Somewhere, a villa remains undescribed.'); return; }
    this.pingT -= dt;
    if (this.pingT <= 0) { this.pingT = RV.rand(4.5, 7); if (this.pings.length < 2) this.spawnPing(); }
    const A = this.area;
    this.bubbles.forEach((b) => {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x - b.w / 2 < A.x) { b.x = A.x + b.w / 2; b.vx = Math.abs(b.vx); }
      if (b.x + b.w / 2 > A.x + A.w) { b.x = A.x + A.w - b.w / 2; b.vx = -Math.abs(b.vx); }
      if (b.y - 20 < A.y) { b.y = A.y + 20; b.vy = Math.abs(b.vy); }
      if (b.y + 20 > A.y + A.h) { b.y = A.y + A.h - 20; b.vy = -Math.abs(b.vy); }
    });
  }
});
