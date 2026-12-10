RV.register(class Title extends Phaser.Scene {
  constructor() { super('Title'); }

  init(data) { this.openLevels = !!(data && data.levels); this.loaded = !!(data && data.loaded); }

  create() {
    this.cameras.main.fadeIn(400, 26, 20, 35);
    RV.audio.music('title');
    const W = RV.W, H = RV.H;

    RV.art.make(this, 'bg_title', 180, 320, (p) => {
      p.grad(0, 0, 180, 320, ['#140f24', '#2b1d4a', '#5a2f6b', '#c45a7a', '#ffb38a']);
      for (let i = 0; i < 70; i++) p.px(RV.randi(0, 179), RV.randi(0, 180), Math.random() < 0.3 ? '#ffd166' : '#fff6e9');
      // three places on the horizon: hills (Arunachal), towers (Bangalore), temple gopuram (Coimbatore)
      const hill = (x) => 250 - 18 * Math.sin(x * 0.03) - 8 * Math.sin(x * 0.09 + 1);
      for (let x = 0; x < 180; x++) p.r(x, hill(x), 1, 320, '#3a2a55');
      [[100, 30, 8], [112, 44, 10], [126, 26, 7], [138, 38, 9], [150, 22, 6]].forEach(([x, h, w]) => {
        p.r(x, 262 - h, w, h + 60, '#241a3a');
        for (let y = 262 - h + 3; y < 258; y += 5) for (let xx = x + 2; xx < x + w - 1; xx += 3) if (Math.random() < 0.5) p.px(xx, y, '#ffd166');
      });
      for (let i = 0; i < 6; i++) p.r(30 - i * 2, 230 + i * 6, 12 + i * 4, 6, '#241a3a');
      p.r(34, 222, 4, 8, '#241a3a');
      p.r(0, 268, 180, 60, '#1a1423');
      for (let x = 0; x < 180; x += 6) p.px(x + 2, 270 + (x % 3), '#2b2140');
    });
    RV.img(this, 0, 0, 'bg_title').setOrigin(0);

    const title = RV.ui.title(this, W / 2, 120, 'RHEAVERSE', 32, RV.COL.paper, { origin: 0.5, stroke: RV.COL.rose, strokeThickness: 8 });
    this.tweens.add({ targets: title, y: 128, duration: 1600, ease: 'Sine.inOut', yoyo: true, repeat: -1 });
    const sub = RV.ui.title(this, W / 2, 178, 'LEVEL 25 UNLOCKED', 8, RV.COL.gold, { origin: 0.5 });
    this.tweens.add({ targets: sub, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    const rhea = RV.chars.sprite(this, W / 2, 632, 'rhea').walk(true);
    rhea.setScale(4);

    const idx = RV.save.get('idx') || 0;
    const done = RV.save.get('done');
    let y = 290;
    const reached = RV.flow.reached();
    if (idx > 0) {
      RV.ui.button(this, W / 2, y, 220, 48, 'CONTINUE', () => RV.flow.start(this, idx), { size: 16 });
      RV.ui.text(this, W / 2, y + 30, 'at: ' + RV.fmt(RV.FLOW[idx].label), 20, RV.COL.paper, { origin: [0.5, 0] });
      y += 80;
      RV.ui.button(this, W / 2, y, 220, 40, 'NEW GAME', () => RV.flow.start(this, 0), { fill: RV.COL.plum });
      y += 54;
    } else {
      RV.ui.button(this, W / 2, y, 220, 52, 'START', () => RV.flow.start(this, 0), { size: 16 });
      y += 66;
    }
    // every minigame is always playable from here
    RV.ui.button(this, W / 2, y, 220, 40, 'MINIGAMES', () => this.levelSelect(), { fill: RV.COL.plum, once: false });
    const games = this.minigames();
    const n = games.filter((g) => RV.flow.isCleared(g.i)).length;
    if (n > 0) RV.ui.text(this, W / 2, y + 26, `${n}/${games.length} cleared`, 20, RV.COL.gold, { origin: [0.5, 0] });

    // save the current game to a file / load a game from a file
    y += 70;
    RV.ui.button(this, W / 2 - 56, y, 104, 34, 'SAVE FILE', () => {
      RV.save.exportFile();
      RV.ui.pop(this, W / 2, y - 34, 'SAVED TO FILE!', RV.COL.mint);
    }, { fill: RV.COL.plum, once: false });
    RV.ui.button(this, W / 2 + 56, y, 104, 34, 'LOAD FILE', () => {
      RV.save.importFile((ok, why) => {
        if (!this.scene.isActive()) return;
        if (ok) this.scene.restart({ loaded: true });
        else RV.ui.pop(this, W / 2, y - 34, why || 'Couldn\'t load that.', RV.COL.red);
      });
    }, { fill: RV.COL.plum, once: false });
    if (this.loaded) {
      this.loaded = false;
      RV.ui.pop(this, W / 2, 230, 'GAME LOADED!', RV.COL.mint, 16);
    }
    if (this.openLevels) this.levelSelect();

    // mute + fullscreen
    const mute = RV.ui.title(this, W - 12, 12, RV.audio.muted ? 'SOUND:OFF' : 'SOUND:ON', 8, RV.COL.paper, { origin: [1, 0] });
    mute.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      RV.audio.init();
      const m = RV.audio.toggleMute();
      mute.setText(m ? 'SOUND:OFF' : 'SOUND:ON');
      if (!m) RV.audio.music('title');
    });
    if (this.scale.fullscreen.available) {
      const fs = RV.ui.title(this, 12, 12, 'FULLSCREEN', 8, RV.COL.paper);
      fs.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        if (this.scale.isFullscreen) this.scale.stopFullscreen(); else this.scale.startFullscreen();
      });
    }
    RV.ui.text(this, W / 2, H - 10, 'made for one very specific person', 18, '#ffffff88', { origin: 0.5 });
  }

  // All playable minigames in story order, grouped under their chapter.
  minigames() {
    const out = [];
    let chapter = null;
    const names = { cbe: 'COIMBATORE', blr: 'BANGALORE', arp: 'ARUNACHAL PRADESH' };
    RV.FLOW.forEach((e, i) => {
      if (e.scene === 'TravelMap') { chapter = names[e.data.to]; return; }
      const sc = this.scene.get(e.scene);
      if (sc instanceof RV.Level || sc.hangout) out.push({ i, label: RV.fmt(e.label) + (sc.hangout ? ' (relax)' : ''), chapter });
    });
    return out;
  }

  levelSelect() {
    const D = 300, objs = [];
    const add = (o) => { objs.push(o); return o; };
    add(this.add.rectangle(0, 0, RV.W, RV.H, 0x1a1423, 0.96).setOrigin(0).setDepth(D).setInteractive());
    add(RV.ui.title(this, RV.W / 2, 30, 'MINIGAMES', 16, RV.COL.gold, { origin: 0.5, depth: D + 1 }));
    let y = 58, chapter = null;
    this.minigames().forEach((g) => {
      if (g.chapter !== chapter) {
        chapter = g.chapter;
        add(RV.ui.title(this, 24, y + 6, chapter, 8, RV.COL.pink, { depth: D + 1 }));
        y += 26;
      }
      const done = RV.flow.isCleared(g.i);
      const row = add(this.add.container(RV.W / 2, y + 14).setDepth(D + 1));
      const bg = this.add.graphics();
      RV.ui.panelG(bg, -156, -14, 312, 28, RV.COL.dark, done ? RV.COL.gold : '#6b5b7b');
      row.add([bg, RV.ui.text(this, -132, 0, g.label, 22, RV.COL.paper, { origin: [0, 0.5] })]);
      if (done) row.add(RV.img(this, -144, 0, 'star'));
      row.setSize(312, 28).setInteractive({ useHandCursor: true }).on('pointerup', () => { RV.audio.sfx('select'); RV.flow.start(this, g.i); });
      y += 33;
    });
    add(RV.ui.text(this, RV.W / 2, RV.H - 24, 'Tap any minigame to play it. Stars = cleared.', 18, '#ffffff88', { origin: 0.5, depth: D + 1 }));
    const close = add(RV.ui.title(this, RV.W - 14, 22, 'X', 16, RV.COL.pink, { origin: [1, 0], depth: D + 1 }));
    close.setInteractive({ useHandCursor: true }).on('pointerup', () => objs.forEach((o) => o.destroy()));
  }
});
