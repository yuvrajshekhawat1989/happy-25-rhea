// Arunachal: one school year as a teacher. Every term brings a new problem; keep the CHAOS bar from filling.
//   SUMMER  - it's too hot; the kids bring her the fan. Tap whoever is overheating to point the fan at them.
//   MONSOON - rainy day, no PT: a spelling game. Tap the missing letter of each word on the board.
//   AUTUMN  - Annual Day rehearsal. Copy the dance moves the orange-shirt boy leads.
//   WINTER  - exams. Tap the cheat-chits flying between desks.
// The orange-shirt boy (kid5, front row, centre) is the star. He is unnamed: no name tag shows when he talks.
RV.register(class TeacherRhea extends RV.Level {
  constructor() { super('TeacherRhea'); }

  meta() {
    return {
      title: 'TEACHER ' + RV.NAME.toUpperCase(),
      music: 'arp',
      bg: '#3d2c5e',
      how: 'Every term brings a new problem. Every mistake adds CHAOS, and it carries over all year. If it fills up, you lose!\n\nSUMMER: tap whoever is overheating to point the fan at them.\nMONSOON: tap the missing letter.\nAUTUMN: copy the dance moves.\nWINTER: tap the cheat-chits.',
      intro: [
        ['', 'And then, almost by accident, {NAME} became a teacher.'],
        ['kid5', 'Ma\'am! Ma\'am! MA\'AM! I\'m sitting in front. Forever.', 'happy'],
        ['rhea', 'Alright, class. One whole year. Let\'s do this.', 'determined'],
      ],
      outro: [
        ['', 'Last day of school. Little folded notes all over her desk.'],
        ['kid2', 'Thank you for not getting angry when I ate the chalk.', 'neutral'],
        ['kid3', 'Ma\'am, please keep teaching us. Don\'t go to Bangalore.', 'sad'],
        ['kid4', 'I drew you. You have seven fingers in it. Sorry.', 'happy'],
        ['kid5', 'Ma\'am... next year also, I\'m sitting in front.', 'happy'],
        ['rhea', 'You guys will make me cry. You\'re all really sweet.', 'sad'],
      ],
    };
  }

  build() {
    const INK = RV.INK;
    // [name, window colour, particle colour, falling style]
    this.SEASONS = [['SUMMER', '#ffd78a', 0xfff3b0, 'sun'], ['MONSOON', '#5d6fa3', 0x9fd3ff, 'rain'], ['AUTUMN', '#b5654a', 0xff9f1c, 'leaf'], ['WINTER', '#8fb8d8', 0xffffff, 'snow']];
    RV.art.make(this, 'bg_class', 180, 320, (p) => {
      p.r(0, 0, 180, 320, '#e9d8b4'); p.dither(0, 0, 180, 140, '#e0cda6', 0);
      p.r(10, 26, 110, 56, '#6b4226'); p.r(13, 29, 104, 50, '#2f5d50');
      p.r(130, 26, 44, 50, '#fff6e9');
      p.r(0, 140, 180, 180, '#a0704a'); for (let y = 146; y < 320; y += 12) p.r(0, y, 180, 1, '#8b5e3c');
      [[20, 136], [74, 136], [128, 136], [20, 182], [74, 182], [128, 182]].forEach(([x, y]) => { p.r(x, y, 32, 12, '#8b5a2b'); p.r(x, y, 32, 3, '#b07a3a'); p.r(x + 2, y + 12, 3, 8, '#6b4226'); p.r(x + 27, y + 12, 3, 8, '#6b4226'); });
    });
    RV.art.make(this, 'chit', 8, 6, (p) => { p.r(0, 0, 8, 6, '#fff6e9'); p.r(1, 2, 6, 1, '#8b8b9e'); p.r(1, 4, 4, 1, '#8b8b9e'); p.outline(INK); });
    RV.img(this, 0, 0, 'bg_class').setOrigin(0);
    this.board = RV.ui.title(this, 128, 108, '', 8, RV.COL.paper, { origin: 0.5, align: 'center', lineSpacing: 6 });
    this.weatherG = this.add.graphics();
    this.kids = [];
    const pos = [[72, 266], [180, 266], [288, 266], [72, 358], [180, 358], [288, 358]];
    pos.forEach(([x, y], i) => {
      const k = RV.chars.sprite(this, x, y, 'kid' + (i + 1)).setDepth(5);
      k.homeX = x; k.homeY = y; this.kids.push(k);
    });
    this.star = this.kids[4];                             // the orange-shirt boy, front row centre
    this.rhea = RV.chars.sprite(this, 40, 520, 'rhea_teacher').setScale(3).setDepth(6);
    this.fx = this.add.graphics().setDepth(20);           // per-term drawing layer (heat bars, fan wind, drips...)
    this.tip = RV.ui.text(this, RV.W / 2, 46, '', 18, RV.COL.paper, { origin: [0.5, 0], depth: 52, stroke: RV.COL.ink, strokeThickness: 4 });   // what to do this term

    this.hud = RV.ui.hud(this, 'TEACHER ' + RV.NAME.toUpperCase());
    RV.ui.title(this, 116, 26, 'CHAOS', 8, RV.COL.paper, { depth: 51 });
    this.chaosBar = RV.ui.meter(this, 162, 26, 106, 8, RV.COL.red);
    this.hud.setInfo('');
    this.hud.setTime(null);
    this.chaos = 0; this.season = 0; this.mode = null; this.termT = 0; this.objs = [];
    this.fan = null; this.seq = null; this.listening = false; this.letterBtns = [];   // fresh state on every attempt
    this.setBoard(0);

    this.input.on('pointerdown', (p) => this.onDown(p));
  }

  setBoard(i) { this.season = i; this.board.setText(this.SEASONS[i][0] + '\nTERM'); this.hud.setInfo(`Term ${i + 1}/4`); }

  // ── the year, term by term ───────────────────────────────────
  begin() { this.year(this.runId); }

  // Story beats between terms pause the clock (dialogue only on the first attempt).
  async beat(id, lines) {
    if (this.retry || !lines.length) return;
    this.running = false;
    await RV.say(this, lines);
    if (this.alive(id) && !this.ended) this.running = true;
  }

  async year(id) {
    await this.beat(id, [
      ['rhea', 'It is SO hot today. I am actually melting.', 'sad'],
      ['kid5', 'Ma\'am, wait! Don\'t melt!', 'shocked'],
    ]);
    if (!this.alive(id) || this.ended) return;
    if (!this.retry) await this.fanArrives(id);   // on a retry the fan is simply already there
    if (!this.alive(id) || this.ended) return;
    await this.beat(id, [
      ['kid5', 'We brought you the fan from the staff room!', 'happy'],
      ['rhea', '...You carried that whole thing here? For me?', 'happy'],
      ['kid5', 'Now everybody is hot, Ma\'am. Point it at us also!', 'determined'],
    ]);
    if (!this.alive(id) || this.ended) return;
    await this.term(id, 0, () => this.startFan(), 20);
    if (!this.alive(id) || this.ended) return;

    this.setBoard(1);
    await this.beat(id, [
      ['kid5', 'Ma\'am, it\'s raining. No PT today!', 'sad'],
      ['rhea', 'Then it\'s a spelling game. Fill in the missing letters!', 'happy'],
    ]);
    if (!this.alive(id) || this.ended) return;
    await this.term(id, 1, () => this.startWords(), 0);
    if (!this.alive(id) || this.ended) return;

    this.setBoard(2);
    await this.beat(id, [
      ['', 'Annual Day is next week.'],
      ['kid5', 'I\'m leading the dance, Ma\'am. I practised in the bathroom.', 'determined'],
      ['rhea', 'Okay. Show me, and I\'ll follow.', 'happy'],
    ]);
    if (!this.alive(id) || this.ended) return;
    await this.term(id, 2, () => this.startDance(), 0);
    if (!this.alive(id) || this.ended) return;

    this.setBoard(3);
    await this.beat(id, [
      ['', 'Exams.'],
      ['kid5', 'Ma\'am, I am NOT cheating. My paper just... flies.', 'neutral'],
      ['rhea', 'Eyes on your own paper, all of you.', 'determined'],
    ]);
    if (!this.alive(id) || this.ended) return;
    await this.term(id, 3, () => this.startExam(), 20);
    if (!this.alive(id) || this.ended) return;
    this.win('A whole school year. Summer to winter, and the class survived. Mostly.');
  }

  // Runs one term until its challenge says it's done (or its timer runs out).
  term(id, i, start, seconds) {
    return new Promise((res) => {
      this.setBoard(i);
      RV.ui.pop(this, 180, 200, this.SEASONS[i][0] + '!', RV.COL.gold, 16);
      this.termT = seconds; this.termTimed = seconds > 0; this.termDone = res;
      start();             // chaos is NOT reset: it carries over from term to term
    });
  }

  endTerm() {
    if (!this.mode) return;
    this.mode = null;
    this.objs.forEach((o) => o.destroy()); this.objs = [];
    if (this.letterBtns) { this.letterBtns.forEach((b) => b.destroy()); this.letterBtns = []; }
    this.board.setVisible(true);
    this.fx.clear(); this.tip.setText('');
    RV.audio.sfx('coin');
    const done = this.termDone; this.termDone = null;
    this.time.delayedCall(500, () => done && done());
  }

  addChaos(n, x, y, msg) {
    this.chaos += n;
    RV.audio.sfx('wrong'); RV.vibrate(40);
    if (msg) RV.ui.pop(this, x, y, msg, RV.COL.red);
  }

  // ── SUMMER: the kids bring her the fan ───────────────────────
  makeFan() {
    const c = this.add.container(0, 0).setDepth(25);
    const g = this.add.graphics();
    g.fillStyle(0x2b2140, 1).fillRect(-14, 16, 28, 6).fillRect(-3, 0, 6, 18);
    g.fillStyle(0x8b8b9e, 1).fillCircle(0, 0, 18).fillStyle(0xbfe6ff, 1).fillCircle(0, 0, 15);
    const blades = this.add.graphics();
    c.add([g, blades]);
    c.blades = blades;
    return c;
  }

  fanArrives(id) {
    return new Promise((res) => {
      // two kids pop out to the staff room and carry the big fan back in
      const [a, b] = [this.kids[1], this.kids[5]];
      this.running = false;
      const out = (k) => this.tweens.add({ targets: k, x: 390, duration: 700, onStart: () => k.walk(true).setFlipX(false) });
      out(a); out(b);
      this.time.delayedCall(1000, () => {
        if (!this.alive(id)) return;
        this.fan = this.makeFan(); this.fan.setPosition(430, 470);
        a.setPosition(410, 470).setFlipX(true); b.setPosition(450, 470).setFlipX(true);
        RV.audio.sfx('whoosh');
        this.tweens.add({ targets: [this.fan], x: 180, duration: 1400, ease: 'Sine.out' });
        this.tweens.add({ targets: a, x: 160, duration: 1400, ease: 'Sine.out' });
        this.tweens.add({ targets: b, x: 200, duration: 1400, ease: 'Sine.out', onComplete: () => {
          if (!this.alive(id)) return;
          RV.ui.pop(this, 180, 420, 'THE FAN IS HERE!', RV.COL.gold, 16);
          RV.audio.sfx('win');
          [a, b].forEach((k) => this.tweens.add({ targets: k, x: k.homeX, y: k.homeY, duration: 800, onComplete: () => k.walk(false).setFlipX(false) }));
          this.time.delayedCall(900, () => { if (!this.ended) this.running = true; res(); });
        } });
      });
    });
  }

  startFan() {
    this.mode = 'fan';
    if (!this.fan) { this.fan = this.makeFan(); this.fan.setPosition(180, 470); }   // on a retry, the fan is already here
    // everyone who can overheat: the six kids, and Rhea
    this.hot = this.kids.map((k) => ({ s: k, x: k.x, y: k.y - 54, heat: RV.rand(0.1, 0.35), rate: RV.rand(0.06, 0.11) }));
    this.hot.push({ s: this.rhea, x: this.rhea.x, y: this.rhea.y - 84, heat: 0.5, rate: 0.08 });
    this.aim = this.hot[6]; this.fanAngle = Math.atan2(this.aim.y - 470, this.aim.x - 180);
    this.tip.setText('Tap whoever is hottest to point the fan!');
  }

  tickFan(dt, t) {
    const want = Math.atan2(this.aim.y + 20 - 470, this.aim.x - 180);
    this.fanAngle += (want - this.fanAngle) * Math.min(1, dt * 8);
    const fan = this.fan; fan.blades.clear();
    const spin = t / 40;
    fan.blades.fillStyle(0xfff6e9, 1);
    for (let i = 0; i < 3; i++) { const a = spin + i * 2.094; fan.blades.fillTriangle(0, 0, Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(a + 0.6) * 14, Math.sin(a + 0.6) * 14); }
    const g = this.fx; g.clear();
    // breeze lines toward the target
    g.lineStyle(2, 0xffffff, 0.6);
    for (let i = 0; i < 3; i++) {
      const d = ((t / 6 + i * 40) % 120) + 20, sp = (i - 1) * 0.12;
      g.lineBetween(180 + Math.cos(this.fanAngle + sp) * d, 470 + Math.sin(this.fanAngle + sp) * d, 180 + Math.cos(this.fanAngle + sp) * (d + 14), 470 + Math.sin(this.fanAngle + sp) * (d + 14));
    }
    this.hot.forEach((h) => {
      h.heat += (h === this.aim ? -0.45 : h.rate * (1 + this.elapsed / 60)) * dt;
      h.heat = RV.clamp(h.heat, 0, 1);
      g.fillStyle(0x1a1423, 1).fillRect(h.x - 16, h.y - 4, 32, 7);
      g.fillStyle(h.heat > 0.7 ? 0xff4d4d : h.heat > 0.4 ? 0xff9f1c : 0x7ee0b0, 1).fillRect(h.x - 15, h.y - 3, 30 * h.heat, 5);
      if (h.heat > 0.7) g.fillStyle(0x7cc6ff, 1).fillCircle(h.x + 14, h.y + 14 + ((t / 8) % 10), 2);
      if (h.heat >= 1) { this.addChaos(8, h.x, h.y - 16, h.s === this.rhea ? 'MA\'AM IS MELTING!' : 'TOO HOT!'); h.heat = 0.55; }
    });
  }

  // ── MONSOON: rainy-day spelling game (complete the word) ─────
  startWords() {
    this.mode = 'words';
    if (this.fan) { this.fan.destroy(); this.fan = null; }
    // [word, index of the missing letter]
    this.WORDS = RV.shuffle([['MONSOON', 4], ['UMBRELLA', 3], ['RAINBOW', 5], ['PUDDLE', 4], ['THUNDER', 4], ['ELEPHANT', 5],
      ['BUTTERFLY', 4], ['SCHOOL', 3], ['PENCIL', 4], ['TEACHER', 3], ['MOUNTAIN', 4], ['FROG', 2], ['CLOUDS', 3]]).slice(0, 7);
    this.wordIdx = 0; this.wordFuse = 99; this.letterBtns = [];
    this.board.setVisible(false);
    this.wordText = RV.ui.title(this, 130, 112, '', 16, RV.COL.paper, { origin: 0.5, depth: 8 });
    this.objs.push(this.wordText);
    this.nextWord();
  }

  nextWord() {
    this.letterBtns.forEach((b) => b.destroy()); this.letterBtns = [];
    if (this.wordIdx >= this.WORDS.length) { this.endTerm(); return; }
    const [w, gap] = this.WORDS[this.wordIdx];
    this.answer = w[gap];
    this.wordText.setText(w.slice(0, gap) + '_' + w.slice(gap + 1));
    const pool = 'ABCDEFGHIKLMNOPRSTUWY'.split('').filter((c) => c !== this.answer);
    RV.shuffle([this.answer].concat(RV.shuffle(pool).slice(0, 2))).forEach((ch, i) => {
      this.letterBtns.push(RV.ui.button(this, 110 + i * 76, 596, 62, 56, ch, () => this.pickLetter(ch), { once: false, size: 16, fill: RV.COL.plum, depth: 30 }));
    });
    this.wordFuse = 7;
    this.tip.setText(`Word ${this.wordIdx + 1}/${this.WORDS.length}: tap the missing letter!`);
  }

  pickLetter(ch) {
    if (this.mode !== 'words' || !this.running || this.wordFuse > 50) return;
    if (ch === this.answer) {
      RV.audio.sfx('coin');
      this.wordText.setText(this.WORDS[this.wordIdx][0]);
      RV.ui.pop(this, 180, 330, RV.pick(['CORRECT!', 'YAY MA\'AM!', 'SPELLING CHAMP!']), RV.COL.mint);
      this.kids.forEach((k, j) => this.tweens.add({ targets: k, y: k.homeY - 8, duration: 120, delay: j * 30, yoyo: true }));
      this.wordIdx++; this.wordFuse = 99;              // pause the fuse while the answer shows
      this.time.delayedCall(700, () => { if (this.mode === 'words') this.nextWord(); });
    } else {
      this.addChaos(10, 180, 330, RV.pick(['WRONG LETTER, MA\'AM!', 'HAHA, NO!', 'THAT\'S NOT A WORD!']));
      this.shake(120, 0.008);
    }
  }

  tickWords(dt) {
    if (this.wordFuse > 50) { this.fx.clear(); return; }
    this.wordFuse -= dt;
    const g = this.fx; g.clear();
    g.fillStyle(0x1a1423, 1).fillRect(38, 174, 184, 8);
    g.fillStyle(this.wordFuse < 2.5 ? 0xff4d4d : 0xffd166, 1).fillRect(40, 176, 180 * Math.max(0, this.wordFuse / 7), 4);
    if (this.wordFuse <= 0) {
      this.addChaos(6, 180, 330, 'TOO SLOW, MA\'AM!');
      this.wordText.setText(this.WORDS[this.wordIdx][0]);
      this.wordIdx++; this.wordFuse = 99;
      this.time.delayedCall(700, () => { if (this.mode === 'words') this.nextWord(); });
    }
  }

  // ── AUTUMN: Annual Day dance (copy the moves) ────────────────
  startDance() {
    this.mode = 'dance';
    this.puddles = null;
    this.ARROWS = ['<', '^', '>', 'v'];
    this.round = 0; this.rounds = [3, 4, 5];
    this.danceBtns = this.ARROWS.map((a, i) => {
      const b = RV.ui.button(this, 75 + i * 70, 596, 60, 56, a, () => this.pressMove(i), { once: false, size: 16, fill: RV.COL.plum, depth: 30 });
      this.objs.push(b); return b;
    });
    this.bigArrow = RV.ui.title(this, 180, 196, '', 32, RV.COL.gold, { origin: 0.5, depth: 30, stroke: RV.COL.ink, strokeThickness: 6 });
    this.objs.push(this.bigArrow);
    this.tip.setText('Watch him dance, then copy!');
    this.time.delayedCall(500, () => this.showMoves(this.runId));
  }

  async showMoves(id) {
    if (this.mode !== 'dance') return;
    this.listening = false;
    const n = this.rounds[this.round];
    this.seq = this.seq && this.seq.length === n ? this.seq : Array.from({ length: n }, () => RV.randi(0, 3));
    this.typed = [];
    this.tip.setText(`Watch! Round ${this.round + 1}/3`);
    const k = this.star, dx = [-16, 0, 16, 0], dy = [0, -16, 0, 10];
    for (const m of this.seq) {
      await new Promise((r) => this.time.delayedCall(250, r));
      if (!this.alive(id) || this.mode !== 'dance') return;
      this.bigArrow.setText(this.ARROWS[m]).setScale(1.4);
      this.tweens.add({ targets: this.bigArrow, scale: 1, duration: 200 });
      RV.audio.sfx('blip');
      await new Promise((r) => this.tweens.add({ targets: k, x: k.homeX + dx[m], y: k.homeY + dy[m], duration: 220, yoyo: true, onComplete: r }));
      if (!this.alive(id) || this.mode !== 'dance') return;
      this.bigArrow.setText('');
    }
    this.listening = true;
    this.tip.setText(`Your turn! ${this.typed.length}/${n}`);
  }

  pressMove(i) {
    if (this.mode !== 'dance' || !this.listening || !this.running) return;
    this.typed.push(i);
    const pos = this.typed.length - 1;
    this.tweens.add({ targets: this.rhea, y: 512, duration: 90, yoyo: true });
    if (this.seq[pos] !== i) {
      this.listening = false;
      this.addChaos(12, 180, 330, RV.pick(['WRONG STEP, MA\'AM!', 'HE ADDED A SPIN?!', 'OOPS!']));
      this.seq = null;                                       // a fresh sequence of the same length
      this.time.delayedCall(700, () => this.showMoves(this.runId));
      return;
    }
    RV.audio.sfx('select');
    this.tip.setText(`Your turn! ${this.typed.length}/${this.seq.length}`);
    if (this.typed.length === this.seq.length) {
      this.listening = false; this.round++; this.seq = null;
      RV.ui.pop(this, 180, 330, RV.pick(['SO GOOD, MA\'AM!', 'ANNUAL DAY READY!', 'NAILED IT!']), RV.COL.mint);
      this.kids.forEach((kk, j) => this.tweens.add({ targets: kk, y: kk.homeY - 10, duration: 140, delay: j * 40, yoyo: true }));
      if (this.round >= this.rounds.length) this.time.delayedCall(800, () => this.endTerm());
      else this.time.delayedCall(900, () => this.showMoves(this.runId));
    }
  }

  // ── WINTER: exams; confiscate the cheat-chits ────────────────
  startExam() {
    this.mode = 'exam';
    this.chits = []; this.chitT = 0.6;
    this.tip.setText('Tap the cheat-chits before they land!');
  }

  tickExam(dt) {
    this.chitT -= dt;
    if (this.chitT <= 0) {
      this.chitT = RV.rand(0.75, 1.15) - this.termProgress() * 0.3;
      // he's involved in most of them
      const from = Math.random() < 0.6 ? this.star : RV.pick(this.kids);
      let to; do { to = RV.pick(this.kids); } while (to === from);
      const c = RV.img(this, from.x, from.y - 40, 'chit').setScale(3).setDepth(28);
      c.fx = from.x; c.fy = from.y - 40; c.tx = to.x; c.ty = to.y - 40; c.t = 0; c.dur = RV.rand(1.2, 1.6);
      this.chits.push(c); this.objs.push(c);
      RV.audio.sfx('whoosh');
    }
    for (let i = this.chits.length - 1; i >= 0; i--) {
      const c = this.chits[i];
      c.t += dt / c.dur;
      const k = Math.min(1, c.t);
      c.setPosition(RV.lerp(c.fx, c.tx, k), RV.lerp(c.fy, c.ty, k) - 70 * 4 * k * (1 - k)).setAngle(k * 360);
      if (k >= 1) { this.chits.splice(i, 1); c.destroy(); this.addChaos(7, c.tx, c.ty - 30, 'CHIT PASSED!'); }
    }
  }

  termProgress() { return this.termTimed ? 1 - this.termT / 20 : 0; }

  // ── input ────────────────────────────────────────────────────
  onDown(p) {
    if (!this.running) return;
    if (this.mode === 'fan') {
      const h = this.hot.find((x) => Math.abs(p.x - x.x) < 34 && p.y > x.y - 20 && p.y < x.y + (x.s === this.rhea ? 100 : 70));
      if (h) { this.aim = h; RV.audio.sfx('blip'); }
    } else if (this.mode === 'exam') {
      const c = this.chits.find((cc) => RV.dist(p.x, p.y, cc.x, cc.y) < 34);
      if (c) {
        this.chits.splice(this.chits.indexOf(c), 1);
        RV.audio.sfx('coin'); RV.ui.pop(this, c.x, c.y - 20, 'CONFISCATED!', RV.COL.mint);
        this.tweens.add({ targets: c, x: this.rhea.x, y: this.rhea.y - 60, scale: 1, duration: 300, onComplete: () => c.destroy() });
      }
    }
  }


  // ── frame update ─────────────────────────────────────────────
  tick(dt, t) {
    if (this.mode && this.termTimed) {
      this.termT -= dt;
      this.hud.setTime(this.termT);
      if (this.termT <= 0) { this.endTerm(); }
    } else this.hud.setTime(null);   // untimed term (the dance): no clock
    if (this.mode === 'fan') this.tickFan(dt, t);
    else if (this.mode === 'words') this.tickWords(dt);
    else if (this.mode === 'exam') this.tickExam(dt);

    this.drawWindow();
    if (this.chaos >= 100) {   // checked before the decay, so a full bar always loses
      this.chaosBar.set(1);
      this.lose(RV.pick(['The class staged a coup. Recess is now permanent.', 'Total chaos. Someone is standing on a desk singing.']));
      return;
    }
    // no slow drain: every mistake stays on the bar for the rest of the year
    this.chaosBar.set(this.chaos / 100);
  }

  drawWindow() {
    const g = this.weatherG; g.clear();
    const wx = 260, wy = 52, ww = 88, wh = 100, s = this.SEASONS[this.season];
    g.fillStyle(RV.hex(s[1]), 1).fillRect(wx, wy, ww, wh);
    for (let i = 0; i < 12; i++) {
      const kind = s[3], rain = kind === 'rain';
      const px = wx + ((i * 37 + this.elapsed * (rain ? 10 : 25)) % ww);
      const py = wy + ((i * 53 + this.elapsed * (rain ? 180 : kind === 'sun' ? 8 : 40)) % wh);
      g.fillStyle(s[2], 1).fillRect(px, py, rain ? 2 : kind === 'sun' ? 3 : 4, rain ? 8 : kind === 'sun' ? 3 : 4);
    }
    g.fillStyle(0xfff6e9, 1).fillRect(wx + ww / 2 - 2, wy, 4, wh).fillRect(wx, wy + wh / 2 - 2, ww, 4);
  }

  onEnd() {
    this.mode = null;
    if (this.fan) { this.fan.destroy(); this.fan = null; }
  }
});
