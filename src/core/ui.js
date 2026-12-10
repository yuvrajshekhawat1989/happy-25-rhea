// UI building blocks: text, pixel panels, buttons, HUD, swipe + joystick input, meters.
(function (RV) {
  const ui = {};

  // Body text (VT323). opts: wrap, align, origin, stroke, depth, lineSpacing
  ui.text = (scene, x, y, str, size, color, opts) => {
    opts = opts || {};
    const style = {
      fontFamily: opts.title ? RV.FONT_TITLE : RV.FONT_BODY,
      fontSize: (size || 20) + 'px',
      color: color || RV.COL.paper,
      align: opts.align || 'left',
      lineSpacing: opts.lineSpacing || 0,
    };
    if (opts.wrap) style.wordWrap = { width: opts.wrap, useAdvancedWrap: true };
    if (opts.stroke) { style.stroke = opts.stroke; style.strokeThickness = opts.strokeThickness || 4; }
    const t = scene.add.text(Math.round(x), Math.round(y), RV.fmt(str), style);
    if (opts.origin !== undefined) { const o = [].concat(opts.origin); t.setOrigin(o[0], o.length > 1 ? o[1] : o[0]); }
    if (opts.depth !== undefined) t.setDepth(opts.depth);
    return t;
  };
  // Pixel title text (Press Start 2P). Sizes look best at 8, 16, 24, 32.
  ui.title = (scene, x, y, str, size, color, opts) => ui.text(scene, x, y, str, size || 8, color, Object.assign({}, opts, { title: true }));

  // Chunky pixel panel drawn into a Graphics at local coords.
  ui.panelG = (g, x, y, w, h, fill, border) => {
    const B = RV.hex(border || RV.COL.paper), F = RV.hex(fill || RV.COL.dark);
    g.fillStyle(0x000000, 0.35).fillRect(x + 4, y + h, w - 8, 4);
    g.fillStyle(B, 1).fillRect(x + 2, y, w - 4, h).fillRect(x, y + 2, w, h - 4);
    g.fillStyle(F, 1).fillRect(x + 4, y + 2, w - 8, h - 4).fillRect(x + 2, y + 4, w - 4, h - 8);
    return g;
  };
  ui.panel = (scene, x, y, w, h, fill, border) => ui.panelG(scene.add.graphics(), x, y, w, h, fill, border);

  // Button: container centred on (x, y). cb fires on release over the button.
  ui.button = (scene, x, y, w, h, label, cb, opts) => {
    opts = opts || {};
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    const draw = (pressed) => {
      g.clear();
      ui.panelG(g, -w / 2, -h / 2 + (pressed ? 2 : 0), w, h, opts.fill || RV.COL.rose, opts.border || RV.COL.paper);
    };
    draw(false);
    const t = ui.title(scene, 0, 0, label, opts.size || 8, opts.color || RV.COL.paper, { origin: 0.5, align: 'center' });
    c.add([g, t]);
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    let pressed = false, used = false;
    c.on('pointerdown', () => { pressed = true; draw(true); t.y = 2; RV.audio.sfx('blip'); });
    c.on('pointerout', () => { pressed = false; draw(false); t.y = 0; });
    c.on('pointerup', (ptr, lx, ly, ev) => {
      if (!pressed || (opts.once !== false && used)) return;
      pressed = false; draw(false); t.y = 0;
      if (opts.once !== false) used = true;
      if (ev && ev.stopPropagation) ev.stopPropagation();
      RV.audio.sfx('select');
      cb && cb();
    });
    if (opts.depth !== undefined) c.setDepth(opts.depth);
    c.label = t;
    return c;
  };

  // Top HUD bar: title, info line, timer, hearts.
  ui.hud = (scene, title) => {
    const D = 50;
    const g = scene.add.graphics().setDepth(D);
    g.fillStyle(RV.hex(RV.COL.ink), 0.9).fillRect(0, 0, RV.W, 40);
    g.fillStyle(RV.hex(RV.COL.paper), 1).fillRect(0, 40, RV.W, 2);
    ui.title(scene, 10, 7, title, 8, RV.COL.gold, { depth: D + 1 });
    const info = ui.text(scene, 10, 17, '', 20, RV.COL.paper, { depth: D + 1 });
    const timer = ui.title(scene, RV.W - 46, 12, '', 16, RV.COL.paper, { depth: D + 1, origin: [1, 0] });
    let hearts = [];
    return {
      setTime(s) {
        if (s === null || s === undefined) { timer.setText(''); return; }   // no clock
        const v = Math.max(0, Math.ceil(s));
        timer.setText(String(v));
        timer.setColor(s <= 5 ? RV.COL.red : RV.COL.paper);
      },
      setInfo(s) { info.setText(RV.fmt(s)); },
      setLives(n, max) {
        if (hearts.length !== max) {
          hearts.forEach((h) => h.destroy());
          hearts = [];
          for (let i = 0; i < max; i++) hearts.push(RV.img(scene, RV.W - 104 - i * 18, 21, 'heart').setDepth(D + 1));
        }
        hearts.forEach((h, i) => h.setTexture(i < n ? 'heart' : 'heart_empty'));
      },
    };
  };

  // Horizontal meter. set(0..1)
  ui.meter = (scene, x, y, w, h, color, depth) => {
    const g = scene.add.graphics().setDepth(depth || 51);
    let col = RV.hex(color || RV.COL.mint);
    const m = {
      g,
      set(v) {
        v = RV.clamp(v, 0, 1);
        g.clear();
        g.fillStyle(RV.hex(RV.COL.paper), 1).fillRect(x - 2, y - 2, w + 4, h + 4);
        g.fillStyle(RV.hex(RV.COL.ink), 1).fillRect(x, y, w, h);
        g.fillStyle(col, 1).fillRect(x, y, Math.round(w * v), h);
        return m;
      },
      color(c) { col = RV.hex(c); return m; },
    };
    return m.set(0);
  };

  // Swipe/tap detection. cb(dir, pointer) where dir is left/right/up/down/tap.
  // enabled() is checked when the finger goes down, so taps that started on UI are ignored.
  ui.swipe = (scene, cb, enabled, minDist) => {
    minDist = minDist || 28;
    let start = null;
    scene.input.on('pointerdown', (p) => { start = (enabled ? enabled() : true) ? { x: p.x, y: p.y, t: p.downTime } : null; });
    scene.input.on('pointerup', (p) => {
      if (!start) return;
      const dx = p.x - start.x, dy = p.y - start.y;
      const s = start; start = null;
      if (Math.hypot(dx, dy) < minDist) cb('tap', p, s);
      else if (Math.abs(dx) > Math.abs(dy)) cb(dx > 0 ? 'right' : 'left', p, s);
      else cb(dy > 0 ? 'down' : 'up', p, s);
    });
    if (scene.input.keyboard) {
      scene.input.keyboard.on('keydown', (e) => {
        if (enabled && !enabled()) return;
        const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'tap', a: 'left', d: 'right', w: 'up', s: 'down' };
        if (map[e.key]) cb(map[e.key], null, null);
      });
    }
  };

  // Floating virtual joystick: touch anywhere and drag. Also arrow keys / WASD.
  ui.joystick = (scene, enabled) => {
    const g = scene.add.graphics().setDepth(90);
    const js = { vx: 0, vy: 0, active: false, base: null, id: null };
    const R = 44;
    const draw = (kx, ky) => {
      g.clear();
      if (!js.base) return;
      g.fillStyle(0xfff6e9, 0.15).fillCircle(js.base.x, js.base.y, R);
      g.lineStyle(2, 0xfff6e9, 0.5).strokeCircle(js.base.x, js.base.y, R);
      g.fillStyle(0xfff6e9, 0.6).fillCircle(kx, ky, 18);
    };
    scene.input.on('pointerdown', (p) => {
      if (enabled && !enabled(p)) return;
      if (js.id !== null) return;
      js.id = p.id; js.base = { x: p.x, y: p.y }; js.active = true; draw(p.x, p.y);
    });
    scene.input.on('pointermove', (p) => {
      if (p.id !== js.id || !js.base) return;
      let dx = p.x - js.base.x, dy = p.y - js.base.y;
      const d = Math.hypot(dx, dy);
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      js.vx = d > 6 ? dx / R : 0; js.vy = d > 6 ? dy / R : 0;
      draw(js.base.x + dx, js.base.y + dy);
    });
    const up = (p) => { if (p.id !== js.id) return; js.id = null; js.base = null; js.vx = js.vy = 0; js.active = false; draw(); };
    scene.input.on('pointerup', up);
    scene.input.on('pointerupoutside', up);
    const keys = scene.input.keyboard ? scene.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D') : null;
    js.read = () => {
      let x = js.vx, y = js.vy;
      if (keys) {
        const kx = (keys.RIGHT.isDown || keys.D.isDown ? 1 : 0) - (keys.LEFT.isDown || keys.A.isDown ? 1 : 0);
        const ky = (keys.DOWN.isDown || keys.S.isDown ? 1 : 0) - (keys.UP.isDown || keys.W.isDown ? 1 : 0);
        if (kx || ky) { const n = Math.hypot(kx, ky); x = kx / n; y = ky / n; }
      }
      return { x, y };
    };
    js.hide = () => { js.id = null; js.base = null; js.vx = js.vy = 0; draw(); };
    return js;
  };

  // Burst of particles at (x, y).
  ui.burst = (scene, x, y, key, count, tints, opts) => {
    opts = opts || {};
    const e = scene.add.particles(x, y, key || 'spark', {
      speed: { min: opts.minSpeed || 60, max: opts.maxSpeed || 200 },
      angle: opts.angle || { min: 0, max: 360 },
      lifespan: opts.life || 600,
      scale: { start: opts.scale || 2, end: 0 },
      gravityY: opts.gravity || 0,
      tint: tints || [0xffffff],
      emitting: false,
    }).setDepth(opts.depth || 80);
    e.explode(count || 12);
    scene.time.delayedCall((opts.life || 600) + 200, () => e.destroy());
    return e;
  };

  // Floating text that rises and fades.
  ui.pop = (scene, x, y, str, color, size) => {
    const t = ui.title(scene, x, y, str, size || 8, color || RV.COL.gold, { origin: 0.5, depth: 95, stroke: RV.COL.ink, strokeThickness: 4 });
    t.x = RV.clamp(x, t.width / 2 + 4, RV.W - t.width / 2 - 4); // keep it on screen
    scene.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 800, ease: 'Cubic.out', onComplete: () => t.destroy() });
    return t;
  };

  // Full-screen tap catcher. Resolves on tap.
  ui.tapAnywhere = (scene, label, y) => new Promise((resolve) => {
    const z = scene.add.zone(0, 0, RV.W, RV.H).setOrigin(0).setInteractive().setDepth(400).setScrollFactor(0);
    const t = label ? ui.title(scene, RV.W / 2, y || RV.H - 40, label, 8, RV.COL.paper, { origin: 0.5, depth: 401, stroke: RV.COL.ink, strokeThickness: 4 }).setScrollFactor(0) : null;
    if (t) scene.tweens.add({ targets: t, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });
    z.once('pointerdown', () => { RV.audio.sfx('blip'); z.destroy(); if (t) t.destroy(); resolve(); });
  });

  RV.ui = ui;
})(RV);
