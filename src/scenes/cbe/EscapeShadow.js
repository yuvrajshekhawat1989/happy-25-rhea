// Level 2: top-down campus maze. Survive 60 seconds without Abita catching you.
RV.register(class EscapeShadow extends RV.Level {
  constructor() { super('EscapeShadow'); }

  meta() {
    return {
      title: 'ESCAPE ABITA',
      music: 'tense',
      bg: '#2b2140',
      how: 'Touch anywhere and drag to move (or use arrow keys).\n\nHide in bushes and dodge her line of sight.\n\nIf she loses you for too long, she CALLS you. The ringing gives you away, even in a bush, so tap DECLINE fast!\n\nSurvive 60 seconds.',
      intro: [
        ['', 'You also made a friend. Sort of.'],
        ['shadow', '{NAME}!! I saved you a seat. And a seat for your bag. And a seat for my bag next to your bag.', 'happy'],
        ['shadow', 'Who was that you were talking to? You don\'t need other friends. You have ME.', 'determined'],
        ['rhea', '...I need to go to the library. Alone.', 'shocked'],
        ['shadow', 'I\'ll come.', 'happy'],
        ['rhea', 'I gotta run!', 'determined'],
      ],
      outro: [
        ['shadow', 'I can\'t find you, {NAME}...', 'sad'],
        ['rhea', 'Oh, that\'s good.', 'happy'],
      ],
    };
  }

  build() {
    const MAP = [
      'WWWWWWWWWWW',
      'W....W..HSW',
      'W.WW.W.WW.W',
      'W.W.....W.W',
      'W.W.WWW.W.W',
      'W...WHW...W',
      'WWW.W.W.WWW',
      'WH.......HW',
      'WWW.WWW.WWW',
      'W.........W',
      'W.WW.W.WW.W',
      'W.W..H..W.W',
      'W.W.WWW.W.W',
      'WP........W',
      'WWWWWWWWWWW',
    ];
    this.MAP = MAP;
    this.T = 32; this.OX = 4; this.OY = 70;
    this.COLS = 11; this.ROWS = 15;
    RV.art.make(this, 'maze', 176, 240, (p) => {
      MAP.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          const x = c * 16, y = r * 16, ch = row[c];
          if (ch === 'W') {
            p.r(x, y, 16, 16, '#b5654a');
            for (let yy = 0; yy < 16; yy += 4) { p.r(x, y + yy, 16, 1, '#8e4a36'); p.r(x + ((yy / 4) % 2 ? 4 : 10), y + yy, 1, 4, '#8e4a36'); }
            if (r > 0 && MAP[r - 1][c] !== 'W') p.r(x, y, 16, 2, '#d98a6c');
          } else {
            p.r(x, y, 16, 16, '#d8c7a8');
            p.px(x + 3, y + 5, '#c8b798'); p.px(x + 11, y + 12, '#c8b798'); p.px(x + 8, y + 2, '#c8b798');
            if (ch === 'H') {
              p.circle(x + 8, y + 9, 7, '#2f7a44'); p.circle(x + 5, y + 7, 4, '#3f9f5a'); p.circle(x + 11, y + 8, 4, '#3f9f5a');
              p.px(x + 4, y + 5, '#7ee0b0'); p.px(x + 11, y + 6, '#7ee0b0'); p.px(x + 8, y + 11, '#7ee0b0');
            }
          }
        }
      });
    });
    RV.img(this, this.OX, this.OY, 'maze').setOrigin(0);
    RV.ui.text(this, this.OX + 8, this.OY + 4, 'LIBRARY', 16, '#ffffff99');
    RV.ui.text(this, this.OX + 200, this.OY + 290, 'CANTEEN', 16, '#ffffff99');

    const find = (ch) => { for (let r = 0; r < this.ROWS; r++) { const c = MAP[r].indexOf(ch); if (c >= 0) return { c, r }; } return null; };
    const ps = find('P'), ss = find('S');
    this.player = RV.chars.sprite(this, this.cx(ps.c), this.cy(ps.r) + 14, 'rhea_cbe').setDepth(20);
    this.px = this.cx(ps.c); this.py = this.cy(ps.r);
    this.shadow = RV.chars.sprite(this, this.cx(ss.c), this.cy(ss.r) + 14, 'shadow').setDepth(21).setVisible(false);
    this.sx = this.cx(ss.c); this.sy = this.cy(ss.r);
    this.mark = RV.ui.title(this, 0, 0, '!', 16, RV.COL.red, { origin: 0.5, depth: 30, stroke: RV.COL.ink }).setVisible(false);

    this.hud = RV.ui.hud(this, 'ESCAPE ABITA');
    this.timeLeft = 60; this.hud.setTime(60); this.hud.setInfo('Survive!');
    this.path = []; this.repath = 0; this.lastSeen = null; this.wanderT = 0; this.awake = false;
    // Bushes hide Rhea. When Abita can't see her for a while, she calls Rhea,
    // and the ringtone gives Rhea away, even inside a bush.
    this.unseen = 0; this.ringing = 0; this.ringBeep = 0; this.dialing = 0;
    this.phoneIcon = RV.img(this, 0, 0, 'phone').setDepth(23).setVisible(false);
    this.dialMark = RV.ui.title(this, 0, 0, 'calling.', 8, RV.COL.paper, { origin: 0.5, depth: 55, stroke: RV.COL.ink, strokeThickness: 3 }).setVisible(false);
    this.bushes = [];
    MAP.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] === 'H') this.bushes.push({ c, r }); });
    this.ringMark = RV.ui.title(this, 0, 0, 'RING RING', 8, RV.COL.red, { origin: 0.5, depth: 31, stroke: RV.COL.paper, strokeThickness: 3 }).setVisible(false);
    this.msgT = 2.5; this.msgIdx = 0;
    this.msgs = RV.shuffle(['where r u??', 'who was THAT', 'why did u sit with HER', 'i saved u a seat. for 4 years.', 'reply. now.',
      'i\'m outside ur class', 'u look tired. i brought lunch. and dinner.', 'don\'t ignore me :)',
      'we\'re matching tomorrow ok', 'i made us a group chat. just us two.', 'saw ur insta story. who\'s that', 'pick up!!!']);
    this.notif = this.add.container(RV.W / 2, 600).setDepth(60).setAlpha(0);
    const ng = this.add.graphics(); RV.ui.panelG(ng, -172, -34, 344, 70, RV.COL.paper, RV.COL.ink);
    this.notifTitle = RV.ui.title(this, -160, -26, 'ABITA', 8, RV.COL.rose);
    this.notifText = RV.ui.text(this, -160, -14, '', 20, RV.COL.ink, { wrap: 318, lineSpacing: -4 });
    this.notif.add([ng, this.notifTitle, this.notifText]);

    // incoming-call card with a DECLINE button
    this.call = this.add.container(RV.W / 2, 700).setDepth(70);
    const cg = this.add.graphics(); RV.ui.panelG(cg, -170, -32, 340, 64, '#2b2140', RV.COL.mint);
    const dg = this.add.graphics(); RV.ui.panelG(dg, 64, -22, 96, 44, '#e63946', RV.COL.paper);
    this.call.add([cg, dg,
      RV.ui.title(this, -156, -20, 'INCOMING CALL', 8, RV.COL.mint),
      RV.ui.text(this, -156, -4, 'Abita <3 <3 <3', 22, RV.COL.paper),
      RV.ui.title(this, 112, 0, 'DECLINE', 8, RV.COL.paper, { origin: 0.5 })]);
    this.declineRect = { x: RV.W / 2 + 56, y: 600 - 30, w: 112, h: 60 };
    this.input.on('pointerdown', (p) => {
      if (this.running && this.ringing > 0 && RV.inRect(p.x, p.y, this.declineRect)) this.endCall(true);
    });

    // joystick ignores touches on the DECLINE button
    this.joy = RV.ui.joystick(this, (p) => this.running && !(p && this.ringing > 0 && RV.inRect(p.x, p.y, this.declineRect)));
  }

  // seconds Abita tolerates not seeing Rhea before she calls (gets shorter over time)
  callAfter() { return Math.max(5, 7.5 - this.elapsed / 24); }

  // Abita stops walking, takes out her phone and dials for a moment before it rings.
  startDialing() {
    this.dialing = 1.4;
    this.shadow.walk(false);
    this.phoneIcon.setVisible(true).setPosition(this.sx + 14, this.sy - 4);
    this.dialMark.setVisible(true);
    RV.audio.sfx('tick');
  }

  stopDialing() {
    this.dialing = 0; this.unseen = 0;
    this.phoneIcon.setVisible(false); this.dialMark.setVisible(false);
    this.shadow.walk(true);
  }

  startCall() {
    this.ringing = 3; this.ringBeep = 0; this.unseen = 0;
    this.notif.setAlpha(0);
    this.tweens.killTweensOf(this.call);
    this.tweens.add({ targets: this.call, y: 600, duration: 180, ease: 'Back.out' });
    RV.vibrate([120, 80, 120]);
  }

  endCall(declined) {
    this.ringing = 0;
    this.ringMark.setVisible(false);
    this.tweens.killTweensOf(this.call);
    this.tweens.add({ targets: this.call, y: 700, duration: 160 });
    this.unseen = 0;
    if (declined) {
      RV.audio.sfx('blip');
      // she does NOT take it well
      this.msgT = 0.6;
      this.msgs.splice(this.msgIdx % this.msgs.length, 0, RV.pick(['did u just cut my call??', 'WHY did u decline', 'i heard it ring. i know ur close', 'call me back. now.']));
    }
  }

  cx(c) { return this.OX + c * this.T + this.T / 2; }
  cy(r) { return this.OY + r * this.T + this.T / 2; }
  tileAt(x, y) {
    const c = Math.floor((x - this.OX) / this.T), r = Math.floor((y - this.OY) / this.T);
    if (r < 0 || r >= this.ROWS || c < 0 || c >= this.COLS) return 'W';
    return this.MAP[r][c];
  }
  solid(x, y) { return this.tileAt(x, y) === 'W'; }
  boxHits(x, y, h) { return this.solid(x - h, y - h) || this.solid(x + h, y - h) || this.solid(x - h, y + h) || this.solid(x + h, y + h); }

  begin() {
    this.time.delayedCall(1200, () => {
      if (!this.running) return;
      this.awake = true; this.shadow.setVisible(true).walk(true);
      RV.ui.pop(this, this.sx, this.sy - 30, 'FOUND YOU :)', RV.COL.pink);
    });
  }

  bfs(from, to) {
    const key = (c, r) => r * this.COLS + c;
    const prev = new Map(); const q = [from]; prev.set(key(from.c, from.r), null);
    while (q.length) {
      const n = q.shift();
      if (n.c === to.c && n.r === to.r) break;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => {
        const c = n.c + dc, r = n.r + dr;
        if (r < 0 || r >= this.ROWS || c < 0 || c >= this.COLS || this.MAP[r][c] === 'W' || prev.has(key(c, r))) return;
        prev.set(key(c, r), n); q.push({ c, r });
      });
    }
    if (!prev.has(key(to.c, to.r))) return [];
    const path = []; let cur = to;
    while (cur && !(cur.c === from.c && cur.r === from.r)) { path.unshift(cur); cur = prev.get(key(cur.c, cur.r)); }
    return path;
  }

  tileOf(x, y) { return { c: Math.floor((x - this.OX) / this.T), r: Math.floor((y - this.OY) / this.T) }; }

  canSee() {
    const d = RV.dist(this.sx, this.sy, this.px, this.py);
    if (this.ringing > 0) return true;                  // she hears the phone ringing, bush or not
    if (d < this.T * 1.6) return true;                  // too close: she hears you even in a bush
    if (this.tileAt(this.px, this.py) === 'H') return false;
    if (d < this.T * 3.2) return true;
    const steps = Math.ceil(d / 8);
    for (let i = 1; i < steps; i++) {
      const x = RV.lerp(this.sx, this.px, i / steps), y = RV.lerp(this.sy, this.py, i / steps);
      if (this.solid(x, y)) return false;
    }
    return true;
  }

  tick(dt) {
    this.timeLeft -= dt;
    this.hud.setTime(this.timeLeft);
    if (this.timeLeft <= 0) { this.win('You survived 60 seconds of "where r u??"'); return; }

    // player movement with wall sliding + corner assist
    const v = this.joy.read();
    const SP = 112, h = 11;
    const moving = Math.abs(v.x) + Math.abs(v.y) > 0.1;
    if (moving) {
      const nx = this.px + v.x * SP * dt;
      if (!this.boxHits(nx, this.py, h)) this.px = nx;
      else if (Math.abs(v.x) > Math.abs(v.y)) { const ty = this.cy(this.tileOf(this.px, this.py).r); this.py += RV.clamp(ty - this.py, -SP * dt, SP * dt); }
      const ny = this.py + v.y * SP * dt;
      if (!this.boxHits(this.px, ny, h)) this.py = ny;
      else if (Math.abs(v.y) >= Math.abs(v.x)) { const tx = this.cx(this.tileOf(this.px, this.py).c); this.px += RV.clamp(tx - this.px, -SP * dt, SP * dt); }
      if (v.x !== 0) this.player.setFlipX(v.x < 0);
    }
    this.player.walk(moving);
    if (!moving) this.player.anims.stop();
    this.player.setPosition(this.px, this.py + 14);
    const inBush = this.tileAt(this.px, this.py) === 'H';
    this.player.setAlpha(inBush ? 0.45 : 1);

    // a ringing phone (started below, when Abita has lost sight of Rhea for too long)
    if (this.ringing > 0) {
      this.ringing -= dt;
      this.ringBeep -= dt;
      if (this.ringBeep <= 0) { this.ringBeep = 0.45; RV.audio.sfx('ring'); }
      this.ringMark.setVisible(true).setPosition(this.px + (Math.random() * 4 - 2), this.py - 44);
      if (this.ringing <= 0) this.endCall(false);
    }

    // her texts (paused while the phone is ringing)
    if (this.ringing <= 0) this.msgT -= dt;
    if (this.msgT <= 0) {
      this.msgT = 4;
      this.notifText.setText(this.msgs[this.msgIdx++ % this.msgs.length]);
      this.notif.setAlpha(1); this.notif.y = 640;
      this.tweens.add({ targets: this.notif, y: 600, duration: 200, ease: 'Back.out' });
      RV.audio.sfx('pop'); RV.vibrate(30);
    }

    if (!this.awake) return;
    const sees = this.canSee();
    if (sees) this.lastSeen = this.tileOf(this.px, this.py);
    // Lost sight of her for too long? Stop, pull out the phone, and call her.
    if (this.dialing > 0) {
      if (sees && this.ringing <= 0) { this.stopDialing(); }      // spotted her while dialing: hang up, chase
      else {
        this.dialing -= dt;
        this.dialMark.setPosition(this.sx, Math.max(this.sy - 56, 54)).setText('calling' + '.'.repeat(1 + Math.floor(this.elapsed * 3) % 3));
        if (this.dialing <= 0) { this.stopDialing(); this.startCall(); this.lastSeen = this.tileOf(this.px, this.py); }
      }
    } else if (this.ringing <= 0) {
      if (sees) this.unseen = 0;
      else { this.unseen += dt; if (this.unseen >= this.callAfter()) this.startDialing(); }
    }
    this.mark.setVisible(this.dialing <= 0).setPosition(this.sx, this.sy - 52).setText(sees ? '!' : '?').setColor(sees ? RV.COL.red : RV.COL.paper);

    this.repath -= dt;
    if (this.repath <= 0) {
      this.repath = 0.25;
      const st = this.tileOf(this.sx, this.sy);
      let target = this.lastSeen;
      if (!sees && target && st.c === target.c && st.r === target.r) {
        // reached where she last saw you: search the closest bush next
        const from = target;
        this.lastSeen = null; target = null;
        const near = this.bushes.slice().sort((a, b) => (Math.abs(a.c - from.c) + Math.abs(a.r - from.r)) - (Math.abs(b.c - from.c) + Math.abs(b.r - from.r)));
        const pick = near.find((b) => !(b.c === st.c && b.r === st.r));
        if (pick) { this.wander = pick; this.wanderT = 4; }
      }
      if (!target) {
        this.wanderT -= 0.25;
        if (this.wanderT <= 0 || !this.wander) {
          this.wanderT = 3;
          let t; do { t = { c: RV.randi(1, 9), r: RV.randi(1, 13) }; } while (this.MAP[t.r][t.c] === 'W');
          this.wander = t;
        }
        target = this.wander;
      }
      this.path = this.bfs(st, target);
    }
    const speed = RV.lerp(82, 104, this.elapsed / 60) * (sees ? 1 : 0.9);
    if (this.path.length && this.dialing <= 0) {   // she stands still while dialing
      const n = this.path[0];
      const tx = this.cx(n.c), ty = this.cy(n.r);
      const dx = tx - this.sx, dy = ty - this.sy, d = Math.hypot(dx, dy);
      if (d < 2) this.path.shift();
      else { const s = Math.min(d, speed * dt); this.sx += dx / d * s; this.sy += dy / d * s; if (Math.abs(dx) > 1) this.shadow.setFlipX(dx < 0); }
    }
    this.shadow.setPosition(this.sx, this.sy + 14);

    if (RV.dist(this.sx, this.sy, this.px, this.py) < 18) {
      this.player.setAlpha(1);
      RV.audio.sfx('hit'); this.shake(250, 0.02);
      RV.ui.pop(this, this.sx, this.sy - 40, 'GOTCHA <3', RV.COL.pink, 16);
      this.lose('She caught you. She brought matching keychains.');
    }
  }

  onEnd() {
    this.shadow.walk(false); this.player.walk(false); this.joy.hide();
    this.ringing = 0; this.ringMark.setVisible(false); this.call.y = 700;
    this.dialing = 0; this.phoneIcon.setVisible(false); this.dialMark.setVisible(false);
  }
});
