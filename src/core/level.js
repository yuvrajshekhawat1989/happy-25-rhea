// Base classes.
//
// RV.Level: a playable level. Flow: intro dialogue (first attempt only) -> how-to card -> play ->
//           LEVEL COMPLETE (continue -> outro dialogue -> next) or LEVEL FAILED (retry).
//   Subclasses implement:
//     meta()      -> { title, how, music, bg, intro: [...lines], outro: [...lines] }
//     build()     create the world (not running yet)
//     begin()     optional, called when play starts
//     tick(dt)    per-frame update while running (dt in seconds)
//   and call this.win(statsText) / this.lose(reasonText).
//
// RV.Story: a non-playable story scene. Subclasses implement build() and async play(id).
(function (RV) {
  // Pause menu button (top-right) + overlay, shared by levels and story scenes.
  // Pauses the scene's timers and tweens while open. opts.restart adds a RESTART LEVEL option.
  function addMenu(scene, opts) {
    const D = 650;
    const btn = scene.add.container(RV.W - 20, 20).setDepth(D).setScrollFactor(0);
    const g = scene.add.graphics();
    RV.ui.panelG(g, -15, -15, 30, 30, RV.COL.plum, RV.COL.paper);
    g.fillStyle(RV.hex(RV.COL.paper), 1).fillRect(-6, -7, 4, 13).fillRect(2, -7, 4, 13);
    btn.add(g).setSize(36, 36).setInteractive({ useHandCursor: true });
    scene.menuOpen = false;
    let objs = [], state = null;

    const close = () => {
      objs.forEach((o) => o.destroy()); objs = [];
      scene.time.paused = false; scene.tweens.resumeAll();
      if (state && state.running) scene.running = true;
      scene.menuOpen = false;
    };
    const open = () => {
      if (scene.menuOpen) return;
      scene.menuOpen = true;
      state = { running: !!scene.running };
      scene.running = false;
      scene.time.paused = true; scene.tweens.pauseAll();
      RV.audio.sfx('select');
      const add = (o) => { if (o.setScrollFactor) o.setScrollFactor(0); objs.push(o); return o; };
      add(scene.add.rectangle(0, 0, RV.W, RV.H, 0x1a1423, 0.8).setOrigin(0).setDepth(D + 10).setInteractive());
      const H = opts.restart ? 350 : 290;
      const top = RV.H / 2 - H / 2;
      add(RV.ui.panel(scene, 40, top, 280, H, RV.COL.dark, RV.COL.paper).setDepth(D + 11));
      add(RV.ui.title(scene, RV.W / 2, top + 34, 'PAUSED', 16, RV.COL.gold, { origin: 0.5, depth: D + 12 }));
      let y = top + 90;
      add(RV.ui.button(scene, RV.W / 2, y, 200, 44, 'RESUME', close, { depth: D + 12 })); y += 60;
      if (opts.restart) {
        add(RV.ui.button(scene, RV.W / 2, y, 200, 44, 'RESTART LEVEL', () => {
          close(); scene.scene.restart({ retry: true, flowIdx: scene.flowIdx });
        }, { depth: D + 12, fill: RV.COL.plum })); y += 60;
      }
      add(RV.ui.button(scene, RV.W / 2, y, 200, 44, 'MINIGAMES', () => {
        close(); RV.audio.stopMusic(); scene.scene.start('Title', { levels: true });
      }, { depth: D + 12, fill: RV.COL.plum })); y += 60;
      add(RV.ui.button(scene, RV.W / 2, y, 200, 44, 'MAIN MENU', () => {
        close(); RV.audio.stopMusic(); scene.scene.start('Title');
      }, { depth: D + 12, fill: RV.COL.plum }));
      add(RV.ui.text(scene, RV.W / 2, top + H - 22, 'Your progress saves automatically.', 18, '#ffffff99', { origin: 0.5, depth: D + 12 }));
    };
    btn.on('pointerup', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); open(); });
    btn.on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); });
    if (scene.input.keyboard) scene.input.keyboard.on('keydown-ESC', () => (scene.menuOpen ? close() : open()));
    return btn;
  }
  RV.addMenu = addMenu;

  class Level extends Phaser.Scene {
    init(data) {
      data = data || {};
      this.flowIdx = data.flowIdx;
      this.retry = !!data.retry;
      this.running = false;
      this.ended = false;
      this.elapsed = 0;
    }

    create() {
      this.runId = (this.runId || 0) + 1;
      const m = this.meta();
      this.m = m;
      this.cameras.main.setBackgroundColor(m.bg || RV.COL.ink);
      this.cameras.main.fadeIn(250, 26, 20, 35);
      RV.audio.music(m.music || null);
      this.build();
      RV.addMenu(this, { restart: true });
      if (RV.DEBUG) this.debugControls();
      this.sequence(this.runId);
    }

    alive(id) { const st = this.sys.settings.status; return id === this.runId && st >= Phaser.Scenes.CREATING && st <= Phaser.Scenes.SLEEPING; }

    async sequence(id) {
      const m = this.m;
      if (!this.retry && m.intro && m.intro.length) await RV.say(this, m.intro);
      if (!this.alive(id)) return;
      await this.howTo(m);
      if (!this.alive(id)) return;
      this.running = true;
      this.elapsed = 0;
      if (this.begin) this.begin();
    }

    howTo(m) {
      return new Promise((resolve) => {
        const D = 450;
        const shade = this.add.rectangle(0, 0, RV.W, RV.H, 0x1a1423, 0.7).setOrigin(0).setDepth(D).setInteractive();
        const c = this.add.container(RV.W / 2, RV.H / 2).setDepth(D + 1);
        const g = this.add.graphics();
        const how = RV.ui.text(this, 0, -40, m.how || '', 22, RV.COL.paper, { origin: [0.5, 0], align: 'center', wrap: 260 });
        const h = Math.max(230, how.height + 170);
        RV.ui.panelG(g, -150, -h / 2, 300, h, RV.COL.dark, RV.COL.paper);
        how.y = -h / 2 + 76;
        const title = RV.ui.title(this, 0, -h / 2 + 30, m.title, 16, RV.COL.gold, { origin: 0.5, align: 'center' });
        const sub = RV.ui.title(this, 0, -h / 2 + 52, this.retry ? 'TRY AGAIN' : 'HOW TO PLAY', 8, RV.COL.pink, { origin: 0.5 });
        const btn = RV.ui.button(this, 0, h / 2 - 40, 160, 44, 'START', () => {
          shade.destroy(); c.destroy();
          resolve();
        });
        c.add([g, title, sub, how, btn]);
        c.setScale(0.8); c.alpha = 0;
        this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 220, ease: 'Back.out' });
      });
    }

    update(t, dtMs) {
      if (!this.running) return;
      const dt = Math.min(dtMs, 50) / 1000;
      this.elapsed += dt;
      this.tick(dt, t);
    }

    win(stats, extra) {
      if (this.ended || this.menuOpen) return;
      this.ended = true; this.running = false;
      RV.audio.stopMusic();
      RV.audio.sfx('win');
      if (this.onEnd) this.onEnd(true);
      this.time.delayedCall(700, () => this.banner(true, stats, extra));
    }

    lose(reason) {
      if (this.ended || this.menuOpen) return;
      this.ended = true; this.running = false;
      RV.audio.stopMusic();
      RV.audio.sfx('lose');
      RV.vibrate(200);
      if (this.onEnd) this.onEnd(false);
      this.time.delayedCall(700, () => this.banner(false, reason));
    }

    banner(won, text, extra) {
      const D = 450;
      const shade = this.add.rectangle(0, 0, RV.W, RV.H, 0x1a1423, 0.75).setOrigin(0).setDepth(D).setInteractive();
      const c = this.add.container(RV.W / 2, RV.H / 2).setDepth(D + 1);
      const g = this.add.graphics();
      const H = extra ? 300 : 250;
      RV.ui.panelG(g, -150, -H / 2, 300, H, RV.COL.dark, won ? RV.COL.gold : RV.COL.red);
      const head = RV.ui.title(this, 0, -H / 2 + 44, won ? 'LEVEL\nCOMPLETE' : 'LEVEL\nFAILED', 16, won ? RV.COL.gold : RV.COL.red,
        { origin: 0.5, align: 'center', lineSpacing: 10 });
      const sub = RV.ui.text(this, 0, -H / 2 + 92, text || '', 22, RV.COL.paper, { origin: [0.5, 0], align: 'center', wrap: 260 });
      const items = [g, head, sub];
      const btnY = H / 2 - (extra ? 92 : 40);
      if (won) {
        items.push(RV.ui.button(this, 0, btnY, 180, 44, 'CONTINUE', () => {
          shade.destroy(); c.destroy();
          this.finish();
        }));
        if (extra) items.push(RV.ui.button(this, 0, btnY + 54, 220, 40, extra.label, extra.cb, { fill: RV.COL.plum, once: false }));
      } else {
        items.push(RV.ui.button(this, 0, btnY, 180, 44, 'RETRY', () => {
          this.scene.restart({ retry: true, flowIdx: this.flowIdx });
        }));
      }
      c.add(items);
      c.setScale(0.6); c.alpha = 0;
      this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 300, ease: 'Back.out' });
    }

    async finish() {
      const id = this.runId;
      if (this.m.outro && this.m.outro.length) await RV.say(this, this.m.outro);
      if (!this.alive(id)) return;
      RV.flow.next(this);
    }

    debugControls() {
      const mk = (x, label, fn) => {
        const t = RV.ui.title(this, x, 50, label, 8, '#000', { depth: 600 }).setBackgroundColor('#ffd166').setPadding(4);
        t.setInteractive().on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); fn(); });
      };
      mk(250, 'WIN', () => { this.running = true; this.win('(debug win)'); });
      mk(300, 'LOSE', () => { this.running = true; this.lose('(debug lose)'); });
      if (this.input.keyboard) {
        this.input.keyboard.on('keydown-ONE', () => this.win('(debug win)'));
        this.input.keyboard.on('keydown-TWO', () => this.lose('(debug lose)'));
      }
    }

    // Helpers for subclasses
    shake(ms, k) { this.cameras.main.shake(ms || 150, k || 0.01); }
    flashRed() { this.cameras.main.flash(150, 255, 60, 60); }
  }

  class Story extends Phaser.Scene {
    init(data) { data = data || {}; this.flowIdx = data.flowIdx; this.sceneData = data; }
    create() {
      this.runId = (this.runId || 0) + 1;
      this._leaving = false;
      this.cameras.main.fadeIn(350, 26, 20, 35);
      this.build();
      RV.addMenu(this, { restart: false });
      if (RV.DEBUG) {
        const t = RV.ui.title(this, 250, 8, 'SKIP', 8, '#000', { depth: 600 }).setBackgroundColor('#ffd166').setPadding(4);
        t.setInteractive().on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.next(); });
      }
      this.play(this.runId);
    }
    alive(id) { const st = this.sys.settings.status; return id === this.runId && st >= Phaser.Scenes.CREATING && st <= Phaser.Scenes.SLEEPING; }
    say(lines) { return RV.say(this, lines); }
    wait(ms) { return new Promise((r) => this.time.delayedCall(ms, r)); }
    tween(cfg) { return new Promise((r) => this.tweens.add(Object.assign({}, cfg, { onComplete: r }))); }
    tap(label, y) { return RV.ui.tapAnywhere(this, label, y); }
    next() { if (this._leaving) return; this._leaving = true; RV.flow.next(this); }
    shutdownFlag() { this._leaving = false; }
  }

  RV.Level = Level;
  RV.Story = Story;
})(RV);
