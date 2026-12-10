// Level 14: survive a school year. Answer questions, catch paper planes, keep chaos below 100.
RV.register(class TeacherRhea extends RV.Level {
  constructor() { super('TeacherRhea'); }

  meta() {
    return {
      title: 'TEACHER ' + RV.NAME.toUpperCase(),
      music: 'arp',
      bg: '#3d2c5e',
      how: 'When a kid raises a hand, tap the right answer at the bottom.\n\nTap paper planes to catch them before they fly out.\n\nWrong answers and missed planes raise CHAOS. Survive all four seasons.',
      intro: [
        ['', 'And then, almost by accident, {NAME} became a teacher.'],
        ['kid1', 'Ma\'am! Ma\'am! MA\'AM!', 'happy'],
        ['kid2', 'Ma\'am, he threw a paper plane at the fan!', 'shocked'],
        ['rhea', 'Alright, class. One whole year. Let\'s do this.', 'determined'],
      ],
      outro: [
        ['', 'Last day of school. Six folded notes on her desk.'],
        ['kid1', 'Ma\'am you are the best teacher. Better than Google.', 'happy'],
        ['kid2', 'Thank you for not getting angry when I ate the chalk.', 'neutral'],
        ['kid3', 'Please don\'t go back to Bangalore. There is no traffic here.', 'sad'],
        ['kid4', 'I drew you. You have seven fingers in it. Sorry.', 'happy'],
        ['rhea', '...Who\'s crying? I\'m not crying. The chalk dust is crying.', 'sad'],
      ],
    };
  }

  build() {
    this.Q = [
      ['5 + 3 = ?', '8', ['6', '9']], ['Opposite of HOT?', 'COLD', ['WARM', 'ICE']], ['Capital of Arunachal?', 'ITANAGAR', ['TAWANG', 'ZIRO']],
      ['Which planet is red?', 'MARS', ['VENUS', 'MOON']], ['4 x 3 = ?', '12', ['7', '15']], ['A baby cat is a...', 'KITTEN', ['PUPPY', 'CUB']],
      ['10 - 4 = ?', '6', ['5', '14']], ['C _ T  (animal)', 'A', ['O', 'U']], ['Spider legs?', '8', ['6', '10']], ['More than one MOUSE?', 'MICE', ['MOUSES', 'MEESE']],
      ['Fastest land animal?', 'CHEETAH', ['HORSE', 'YAK']], ['9 + 9 = ?', '18', ['16', '99']], ['Sun rises in the...', 'EAST', ['WEST', 'NORTH']],
      ['Opposite of BIG?', 'SMALL', ['TALL', 'FAT']], ['Days in a week?', '7', ['5', '10']], ['Bees make...', 'HONEY', ['MILK', 'JAM']],
      ['20 / 2 = ?', '10', ['22', '4']], ['Frozen water is...', 'ICE', ['STEAM', 'SAND']],
    ];
    // the school year starts in summer: [name, window sky colour, particle colour, falling style]
    this.SEASONS = [['SUMMER', '#ffd78a', 0xfff3b0, 'sun'], ['MONSOON', '#5d6fa3', 0x9fd3ff, 'rain'], ['AUTUMN', '#b5654a', 0xff9f1c, 'leaf'], ['WINTER', '#8fb8d8', 0xffffff, 'snow']];
    RV.art.make(this, 'bg_class', 180, 320, (p) => {
      p.r(0, 0, 180, 320, '#e9d8b4'); p.dither(0, 0, 180, 140, '#e0cda6', 0);
      p.r(10, 26, 110, 56, '#6b4226'); p.r(13, 29, 104, 50, '#2f5d50');
      p.r(130, 26, 44, 50, '#fff6e9');
      p.r(0, 140, 180, 180, '#a0704a'); for (let y = 146; y < 320; y += 12) p.r(0, y, 180, 1, '#8b5e3c');
      [[20, 136], [74, 136], [128, 136], [20, 182], [74, 182], [128, 182]].forEach(([x, y]) => { p.r(x, y, 32, 12, '#8b5a2b'); p.r(x, y, 32, 3, '#b07a3a'); p.r(x + 2, y + 12, 3, 8, '#6b4226'); p.r(x + 27, y + 12, 3, 8, '#6b4226'); });
    });
    RV.img(this, 0, 0, 'bg_class').setOrigin(0);
    this.board = RV.ui.title(this, 128, 108, '', 8, RV.COL.paper, { origin: 0.5 });
    this.weatherG = this.add.graphics();
    this.kids = [];
    const pos = [[72, 266], [180, 266], [288, 266], [72, 358], [180, 358], [288, 358]];
    pos.forEach(([x, y], i) => {
      const k = RV.chars.sprite(this, x, y, 'kid' + (i + 1)).setDepth(5);
      k.baseY = y; k.q = null; this.kids.push(k);
    });
    this.rhea = RV.chars.sprite(this, 40, 520, 'rhea_teacher').setScale(3).setDepth(6);
    this.answersY = 570;

    this.hud = RV.ui.hud(this, 'TEACHER ' + RV.NAME.toUpperCase());
    RV.ui.title(this, 116, 26, 'CHAOS', 8, RV.COL.paper, { depth: 51 });
    this.chaosBar = RV.ui.meter(this, 162, 26, 106, 8, RV.COL.red);
    this.hud.setInfo('');
    this.chaos = 0; this.season = -1; this.SEASON_LEN = 16; this.qT = 1; this.planeT = 3; this.planes = []; this.active = null; this.chips = [];
    this.stars = 0; this.particles = [];
    this.setSeason(0);

    this.input.on('pointerdown', (p) => {
      if (!this.running) return;
      const pl = this.planes.find((pp) => RV.dist(p.x, p.y, pp.x, pp.y) < 34);
      if (pl) { this.catchPlane(pl); return; }
      const chip = this.chips.find((c) => RV.inRect(p.x, p.y, c.rect));
      if (chip) this.answer(chip);
    });
  }

  setSeason(i) {
    this.season = i;
    const [name] = this.SEASONS[i];
    this.board.setText(name + '\nTERM');
    this.board.setAlign('center').setLineSpacing(6);
    this.hud.setInfo(`Season ${i + 1}/4`);
    RV.ui.pop(this, 180, 200, name + '!', RV.COL.gold, 16);
  }

  ask() {
    const free = this.kids.filter((k) => !k.q);
    const kid = RV.pick(free);
    const [q, a, wrong] = RV.pick(this.Q);
    const bubble = this.add.container(RV.clamp(kid.x, 100, RV.W - 100), kid.y - 74).setDepth(30);
    const g = this.add.graphics(); RV.ui.panelG(g, -95, -22, 190, 44, RV.COL.paper, RV.COL.ink);
    const bar = this.add.rectangle(-90, 16, 180, 4, 0xff7aa2).setOrigin(0, 0.5);
    bubble.add([g, RV.ui.text(this, 0, -2, q, 22, RV.COL.ink, { origin: 0.5 }), bar]);
    bubble.setScale(0); this.tweens.add({ targets: bubble, scale: 1, duration: 150, ease: 'Back.out' });
    kid.q = { bubble, a, life: 6, max: 6, bar };
    this.tweens.add({ targets: kid, y: kid.baseY - 8, duration: 150, yoyo: true, repeat: 3 });
    this.active = kid;
    RV.audio.sfx('pop');
    // answer chips
    this.clearChips();
    const opts = RV.shuffle([a].concat(wrong));
    opts.forEach((o, i) => {
      const x = 130 + i * 80, w = 76;
      const c = this.add.container(x + 0, this.answersY).setDepth(40);
      const cg = this.add.graphics(); RV.ui.panelG(cg, -w / 2, -24, w, 48, RV.COL.gold, RV.COL.ink);
      c.add([cg, RV.ui.text(this, 0, 0, o, o.length > 6 ? 16 : 22, RV.COL.ink, { origin: 0.5 })]);
      this.chips.push({ c, text: o, rect: { x: x - w / 2, y: this.answersY - 24, w, h: 48 } });
    });
  }

  clearChips() { this.chips.forEach((c) => c.c.destroy()); this.chips = []; }

  resolveQ(kid) {
    if (!kid.q) return;
    const b = kid.q.bubble;
    this.tweens.add({ targets: b, scale: 0, duration: 120, onComplete: () => b.destroy() });
    kid.q = null;
    if (this.active === kid) { this.active = null; this.clearChips(); }
  }

  answer(chip) {
    const kid = this.active; if (!kid || !kid.q) return;
    if (chip.text === kid.q.a) {
      this.stars++; this.chaos = Math.max(0, this.chaos - 8);
      RV.audio.sfx('coin');
      const s = RV.img(this, 40, 470, 'star').setScale(3).setDepth(50);
      this.tweens.add({ targets: s, x: kid.x, y: kid.y - 40, duration: 350, ease: 'Quad.out', onComplete: () => { RV.ui.burst(this, s.x, s.y, 'star', 6, [0xffd166], { life: 400 }); s.destroy(); } });
      this.resolveQ(kid);
    } else {
      this.chaos += 18; RV.audio.sfx('wrong'); this.flashRed(); RV.vibrate(50);
      RV.ui.pop(this, kid.x, kid.y - 100, 'WRONG MA\'AM!', RV.COL.red);
      this.resolveQ(kid);
    }
  }

  launchPlane() {
    const kid = RV.pick(this.kids);
    const pl = this.add.graphics().setDepth(35);
    pl.fillStyle(0xfff6e9, 1).fillTriangle(-14, -6, 14, 0, -14, 6).fillStyle(0xcfcfe0, 1).fillTriangle(-14, 0, 14, 0, -6, 6);
    pl.lineStyle(1, 0x1a1423, 1).strokeTriangle(-14, -6, 14, 0, -14, 6);
    pl.x = kid.x; pl.y = kid.y - 30;
    const dir = Math.random() < 0.5 ? -1 : 1;
    pl.vx = dir * RV.rand(80, 120) * (1 + this.season * 0.15); pl.vy = RV.rand(-90, -40);
    pl.scaleX = dir;
    this.planes.push(pl);
    RV.audio.sfx('whoosh');
  }

  catchPlane(pl) {
    this.planes.splice(this.planes.indexOf(pl), 1);
    RV.audio.sfx('pop'); RV.ui.pop(this, pl.x, pl.y - 10, 'CAUGHT!', RV.COL.mint);
    pl.destroy();
  }

  tick(dt) {
    const T = this.SEASON_LEN * 4;
    this.hud.setTime(T - this.elapsed);
    const s = Math.min(3, Math.floor(this.elapsed / this.SEASON_LEN));
    if (s !== this.season) this.setSeason(s);
    if (this.elapsed >= T) { this.win(`A whole school year. ${this.stars} gold stars handed out.`); return; }

    this.chaos = Math.max(0, this.chaos - 1.5 * dt);
    this.chaosBar.set(this.chaos / 100);

    // questions
    if (!this.active) { this.qT -= dt; if (this.qT <= 0) { this.qT = RV.rand(0.6, 1.4); this.ask(); } }
    else {
      const q = this.active.q;
      q.life -= dt; q.bar.width = 180 * Math.max(0, q.life / q.max);
      if (q.life <= 0) { this.chaos += 14; RV.audio.sfx('wrong'); RV.ui.pop(this, this.active.x, this.active.y - 100, 'MA\'AM?!', RV.COL.red); this.resolveQ(this.active); }
    }

    // planes
    this.planeT -= dt;
    if (this.planeT <= 0) { this.planeT = RV.rand(2.6, 4.2) - this.season * 0.4; this.launchPlane(); }
    for (let i = this.planes.length - 1; i >= 0; i--) {
      const pl = this.planes[i];
      pl.vy += 35 * dt; pl.x += pl.vx * dt; pl.y += pl.vy * dt;
      pl.rotation = Math.atan2(pl.vy, Math.abs(pl.vx)) * Math.sign(pl.vx);
      if (pl.x < -30 || pl.x > RV.W + 30 || pl.y > RV.H + 30) {
        this.planes.splice(i, 1); pl.destroy();
        this.chaos += 10; RV.audio.sfx('wrong'); RV.ui.pop(this, RV.clamp(pl.x, 40, RV.W - 40), RV.clamp(pl.y, 80, 560), 'MISSED!', RV.COL.red);
      }
    }

    // weather through the window
    const g = this.weatherG; g.clear();
    const wx = 260, wy = 52, ww = 88, wh = 100;
    g.fillStyle(RV.hex(this.SEASONS[this.season][1]), 1).fillRect(wx, wy, ww, wh);
    for (let i = 0; i < 12; i++) {
      const kind = this.SEASONS[this.season][3], rain = kind === 'rain';
      const px = wx + ((i * 37 + this.elapsed * (rain ? 10 : 25)) % ww);
      const py = wy + ((i * 53 + this.elapsed * (rain ? 180 : kind === 'sun' ? 8 : 40)) % wh);
      const col = this.SEASONS[this.season][2];
      g.fillStyle(col, 1).fillRect(px, py, rain ? 2 : kind === 'sun' ? 3 : 4, rain ? 8 : kind === 'sun' ? 3 : 4);
    }
    g.fillStyle(0xfff6e9, 1).fillRect(wx + ww / 2 - 2, wy, 4, wh).fillRect(wx, wy + wh / 2 - 2, ww, 4);

    if (this.chaos >= 100) { this.chaosBar.set(1); this.lose('The class staged a coup. Recess is now permanent.'); }
  }
});
