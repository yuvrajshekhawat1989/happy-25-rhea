// Cubbon Chill: not a minigame. A peaceful park she can walk around and explore, read her book in,
// and listen to her playlist. Tap anywhere to walk; there's a dog park full of dogs and a lime soda stall. GO HOME continues the story.
//
// PLAYLIST: the original songs (MP3s in assets/music/). A song only downloads when she taps it.
// BOOK: assets/books/animal-farm.pdf opens in a real page-by-page reader.
(function () {
  const M = 'assets/music/';
  const PLAYLIST = [
    { title: 'Mr. Loverman', artist: 'Ricky Montgomery', file: M + 'mr-loverman.mp3' },
    { title: 'End of Beginning', artist: 'Djo', file: M + 'end-of-beginning.mp3' },
    { title: 'Washing Machine Heart', artist: 'Mitski', file: M + 'washing-machine-heart.mp3' },
    { title: 'Line Without a Hook', artist: 'Ricky Montgomery', file: M + 'line-without-a-hook.mp3' },
    { title: 'back to friends', artist: 'sombr', file: M + 'back-to-friends.mp3' },
    { title: 'Little Dark Age', artist: 'MGMT', file: M + 'little-dark-age.mp3' },
    { title: 'I\'m Yours', artist: 'Jason Mraz', file: M + 'im-yours.mp3' },
    { title: 'Boys Will Be Bugs', artist: 'Cavetown', file: M + 'boys-will-be-bugs.mp3' },
    { title: 'Devil Town', artist: 'Cavetown', file: M + 'devil-town.mp3' },
    { title: 'Lemon Boy', artist: 'Cavetown', file: M + 'lemon-boy.mp3' },
    { title: 'Meteor Shower', artist: 'Cavetown', file: M + 'meteor-shower.mp3' },
    { title: 'This Is Home', artist: 'Cavetown', file: M + 'this-is-home.mp3' },
  ];
  const BOOK = {
    file: 'assets/books/animal-farm.pdf', title: 'ANIMAL FARM', author: 'George Orwell', saveKey: 'animalFarmPage',
  };

  // ── the park map (logical pixels; the art is drawn at half size) ─────────────
  const WW = 360, WH = 1200;
  // jogging path (bottom of the park -> up the right side -> across the top)
  const PATH = [[190, 1200], [184, 1110], [150, 1030], [170, 950], [230, 880], [290, 800], [330, 700], [334, 560],
    [334, 420], [330, 280], [300, 140], [220, 90], [120, 90], [60, 120]];
  const TREES = [[20, 140], [18, 330], [16, 560], [26, 760], [40, 980], [56, 1160], [330, 1170], [346, 960],
    [110, 46], [250, 46], [80, 880], [200, 1150]];
  // fenced dog park with a gate in the middle of its bottom fence
  const DOGPARK = { x: 40, y: 150, w: 264, h: 360, gate0: 152, gate1: 200 };
  const STALL = { x: 280, y: 752, w: 44, h: 40 };       // lime soda stall

  RV.register(class CubbonChill extends RV.Story {
    constructor() { super('CubbonChill'); this.hangout = true; }

    build() {
      RV.audio.music('chill');
      this.makeArt();
      const cam = this.cameras.main;
      cam.setBounds(0, 0, WW, WH);
      RV.img(this, 0, 0, 'cubbon_map').setOrigin(0).setDepth(0);

      // trees as separate sprites so Rhea can walk behind them
      TREES.forEach(([x, y]) => RV.img(this, x, y, 'ctree').setOrigin(0.5, 1).setDepth(y / 20));
      this.cloudShadows = [0, 1, 2].map((i) => this.add.ellipse(RV.rand(0, WW), 200 + i * 520, 180, 90, 0x1a1423, 0.08).setDepth(250));

      this.rhea = RV.chars.sprite(this, 160, 1052, 'rhea_park').setScale(3);
      this.rx = 160; this.ry = 1052;
      cam.startFollow(this.rhea, true, 0.12, 0.12, 0, 60);
      this.phones = RV.img(this, 0, 0, 'headphones').setScale(2).setVisible(false);
      this.marker = this.add.circle(0, 0, 8).setStrokeStyle(3, 0xfff6e9, 1).setDepth(0.05).setVisible(false);
      this.target = null;

      // life in the park
      this.joggers = [0, 1].map((i) => {
        const j = RV.chars.sprite(this, 0, 0, 'jogger').setScale(2).walk(true);
        j.t = i * 0.5; j.sp = 0.03 + i * 0.01; return j;
      });
      // the dog park: lots of dogs doing dog things
      RV.ui.title(this, DOGPARK.x + DOGPARK.w / 2, DOGPARK.y + DOGPARK.h + 22, 'DOG PARK', 8, RV.COL.paper, { origin: 0.5, stroke: '#6b4226', strokeThickness: 4 }).setDepth(1);
      this.dogs = [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const d = RV.img(this, RV.rand(70, 270), RV.rand(190, 480), 'dog' + (i % 6)).setOrigin(0.5, 1);
        d.tx = d.x; d.ty = d.y; d.wait = RV.rand(0, 2); d.petT = 0; d.speed = RV.rand(35, 60);
        return d;
      });
      this.ball = RV.img(this, 170, 330, 'ball'); this.ball.vx = 0; this.ball.vy = 0;
      this.birds = []; this.flies = []; this.leaves = [];
      this.birdT = 1; this.leafT = 0.5;
      if (!this.anims.exists('flutter')) this.anims.create({ key: 'flutter', frames: [{ key: 'butterfly', frame: 0 }, { key: 'butterfly', frame: 1 }], frameRate: 8, repeat: -1 });
      if (!this.anims.exists('flap')) this.anims.create({ key: 'flap', frames: [{ key: 'bird', frame: 0 }, { key: 'bird', frame: 1 }], frameRate: 6, repeat: -1 });
      for (let i = 0; i < 7; i++) this.spawnFly();

      // places to discover: walk close and Rhea says something (once per visit)
      this.spots = [
        { x: STALL.x + STALL.w / 2, y: STALL.y + STALL.h + 22, r: 46, text: 'One lime soda, please.', pop: '+1 LIME SODA' },
        { x: 172, y: 330, r: 120, text: 'A whole park full of dogs. Best. Day. Ever.' },
      ];
      this.spots.forEach((s) => { s.inside = false; });
      this.bubble = this.add.container(0, 0).setDepth(400).setVisible(false);
      this.bubbleG = this.add.graphics(); this.bubbleT = RV.ui.text(this, 0, 0, '', 20, RV.COL.ink, { origin: 0.5, align: 'center', wrap: 220 });
      this.bubble.add([this.bubbleG, this.bubbleT]);

      // tap (or hold and drag) to walk
      this.exploring = false;
      this.buildGrid();
      const walkTo = (p) => {
        if (!this.exploring || this.overlay || this.reading || this.menuOpen || p.y > 548) return;
        // work out the map position ourselves: on phones the touch's world position isn't kept up to date when the camera has scrolled
        const wp = this.cameras.main.getWorldPoint(p.x, p.y);
        const tx = RV.clamp(wp.x, 14, WW - 14), ty = RV.clamp(wp.y, 40, WH - 10);
        this.path = this.findPath(this.rx, this.ry, tx, ty);
        this.target = this.path.length ? this.path.shift() : null;
        this.marker.setPosition(tx, ty).setVisible(true).setAlpha(1);
      };
      this.input.on('pointerdown', walkTo);
      this.input.on('pointermove', (p) => { if (p.isDown) walkTo(p); });

      // bottom bar (fixed on screen)
      this.bar = this.add.container(0, 0).setDepth(450).setVisible(false);
      const bg = this.add.graphics(); bg.fillStyle(0x1a1423, 0.75).fillRect(0, 548, RV.W, 92);
      this.nowT = RV.ui.text(this, RV.W / 2, 562, '', 18, RV.COL.paper, { origin: 0.5 });
      this.bar.add([bg, this.nowT,
        RV.ui.button(this, 62, 606, 104, 44, 'READ', () => this.openBook(), { once: false, fill: RV.COL.rose }),
        RV.ui.button(this, 180, 606, 104, 44, 'MUSIC', () => this.openMusic(), { once: false, fill: RV.COL.plum }),
        RV.ui.button(this, 298, 606, 104, 44, 'GO HOME', () => this.leave && this.leave(), { once: false, fill: '#2e9e5b' }),
      ]);
      // Pin the bar AND every button inside it to the screen. (Buttons are tapped using their own
      // scroll setting, so if only the bar is pinned, taps miss once the camera has scrolled.)
      this.bar.setScrollFactor(0, 0, true);
      this.overlay = null; this.reading = false;
      this.trackIdx = -1; this.playing = false; this.audioEl = null; this.fx = null;
      this.events.once('shutdown', () => { this.stopTrack(true); const r = document.getElementById('rv-reader'); if (r) r.remove(); });
    }

    makeArt() {
      const INK = RV.INK;
      RV.art.make(this, 'cubbon_map', WW / 2, WH / 2, (p) => {
        const H = WH / 2;
        p.r(0, 0, 180, H, '#7cc86a');
        p.dither(0, 0, 180, H, '#73bf62', 0);
        for (let i = 0; i < 520; i++) p.px(RV.randi(0, 179), RV.randi(0, H - 1), RV.pick(['#68b357', '#8ad478', '#68b357']));
        for (let i = 0; i < 120; i++) p.px(RV.randi(0, 179), RV.randi(0, H - 1), RV.pick(['#ff9aa2', '#fff6e9', '#ffd166', '#b9a3ff']));
        // winding paths: the jogging loop + a branch to the dog park gate
        const stamp = (x, y, r) => p.circle(x, y, r, '#e8d6aa');
        const road = (pts, r) => {
          for (let i = 0; i < pts.length - 1; i++) {
            const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
            const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4);
            for (let k = 0; k <= n; k++) stamp((x0 + (x1 - x0) * k / n) / 2, (y0 + (y1 - y0) * k / n) / 2, r);
          }
        };
        road(PATH, 6);
        road([[230, 880], [200, 700], [176, 600], [176, DOGPARK.y + DOGPARK.h]], 5);
        // flower beds
        [[90, 40], [40, 470], [130, 560], [70, 300], [150, 455]].forEach(([x, y]) => {
          p.ellipse(x, y, 12, 6, '#5a8a3a');
          for (let i = 0; i < 16; i++) p.px(x + RV.randi(-10, 10), y + RV.randi(-4, 4), RV.pick(['#ff7aa2', '#ffd166', '#fff6e9', '#e63946']));
        });
        // dog park: lighter grass inside a wooden fence, with a gate at the bottom
        const D = { x: DOGPARK.x / 2, y: DOGPARK.y / 2, w: DOGPARK.w / 2, h: DOGPARK.h / 2, g0: DOGPARK.gate0 / 2, g1: DOGPARK.gate1 / 2 };
        p.r(D.x, D.y, D.w, D.h, '#8fd97c');
        for (let i = 0; i < 160; i++) p.px(D.x + RV.randi(1, D.w - 2), D.y + RV.randi(1, D.h - 2), RV.pick(['#7fcb6c', '#a2e28f']));
        const rail = (x, y, w, h) => { p.r(x, y, w, h, '#a0703a'); };
        rail(D.x, D.y, D.w, 2); rail(D.x, D.y, 2, D.h); rail(D.x + D.w - 2, D.y, 2, D.h);
        rail(D.x, D.y + D.h - 2, D.g0 - D.x, 2); rail(D.g1, D.y + D.h - 2, D.x + D.w - D.g1, 2);
        for (let x = D.x; x <= D.x + D.w; x += 8) { if (x > D.g0 - 2 && x < D.g1 + 2) continue; p.r(x - 1, D.y + D.h - 4, 3, 5, '#6b4226'); p.r(x - 1, D.y - 2, 3, 5, '#6b4226'); }
        for (let y = D.y; y <= D.y + D.h; y += 8) { p.r(D.x - 1, y - 1, 3, 4, '#6b4226'); p.r(D.x + D.w - 2, y - 1, 3, 4, '#6b4226'); }
        p.r(D.g0 - 2, D.y + D.h - 6, 3, 8, '#6b4226'); p.r(D.g1, D.y + D.h - 6, 3, 8, '#6b4226');
        // inside: water bowls, a little agility hurdle, a doghouse
        p.ellipse(D.x + 18, D.y + 20, 5, 3, '#2e86ab'); p.ellipse(D.x + 18, D.y + 20, 3, 2, '#7cc6ff');
        p.ellipse(D.x + D.w - 20, D.y + D.h - 24, 5, 3, '#2e86ab'); p.ellipse(D.x + D.w - 20, D.y + D.h - 24, 3, 2, '#7cc6ff');
        p.r(D.x + 90, D.y + 40, 2, 10, '#fff6e9'); p.r(D.x + 110, D.y + 40, 2, 10, '#fff6e9'); p.r(D.x + 90, D.y + 42, 22, 2, '#e63946');
        p.r(D.x + 12, D.y + D.h - 40, 20, 14, '#b5654a'); p.r(D.x + 10, D.y + D.h - 44, 24, 5, '#7a3a2a'); p.r(D.x + 19, D.y + D.h - 34, 6, 8, '#3a2018');
        // lime soda stall: little cart with a green-and-white umbrella
        const S = { x: STALL.x / 2, y: STALL.y / 2, w: STALL.w / 2, h: STALL.h / 2 };
        p.r(S.x, S.y + 8, S.w, S.h - 8, '#e9d8b4'); p.r(S.x, S.y + 8, S.w, 2, '#c8b68e');
        for (let i = 0; i < 6; i++) p.r(S.x - 2 + i * 4, S.y, 4, 6, i % 2 ? '#fff6e9' : '#2e9e5b');
        p.r(S.x + S.w / 2 - 1, S.y + 4, 2, 6, '#6b4226');
        [[3, 12], [8, 12], [13, 12]].forEach(([x, y]) => { p.r(S.x + x, S.y + y, 3, 5, '#a8e6a0'); p.px(S.x + x + 1, S.y + y - 1, '#2e9e5b'); });
        p.circle(S.x + 19, S.y + 14, 2, '#8bd450');
        p.r(S.x + 2, S.y + S.h, 3, 3, '#222'); p.r(S.x + S.w - 5, S.y + S.h, 3, 3, '#222');
        // bench + picnic mat
        p.r(116, 462, 30, 4, '#8b5a2b'); p.r(116, 457, 30, 3, '#6b4226'); p.r(118, 466, 2, 4, '#5a3a1a'); p.r(142, 466, 2, 4, '#5a3a1a');
        for (let y = 0; y < 20; y++) for (let x = 0; x < 40; x++) p.px(60 + x, 516 + y, ((Math.floor(x / 5) + Math.floor(y / 5)) % 2) ? '#e63946' : '#fff6e9');
      });
      RV.art.make(this, 'ctree', 34, 44, (p) => {
        p.ellipse(17, 41, 13, 3, '#00000033');
        p.r(15, 26, 5, 16, '#7a5230'); p.r(15, 26, 2, 16, '#946a40');
        p.circle(17, 16, 15, '#2f7a44'); p.circle(10, 12, 8, '#3f9f5a'); p.circle(24, 18, 8, '#3f9f5a'); p.circle(17, 8, 7, '#4fb06a');
        for (let i = 0; i < 10; i++) p.px(RV.randi(5, 29), RV.randi(3, 26), '#7ee0b0');
        p.outline(INK);
      });
      // six different dogs
      [['#e0b070', '#a0702a'], ['#2b2140', '#14101c'], ['#fff6e9', '#3a2a20'], ['#8b5a2b', '#5a3a1a'], ['#b8b8c8', '#6b6b7b'], ['#d98a4c', '#fff6e9']]
        .forEach(([fur, ear], i) => RV.art.make(this, 'dog' + i, 16, 12, (p) => {
          p.r(2, 4, 10, 5, fur); p.r(10, 1, 5, 5, fur); p.px(10, 0, ear); p.px(14, 0, ear); p.px(13, 2, INK); p.px(15, 4, INK);
          p.r(3, 9, 2, 3, fur); p.r(9, 9, 2, 3, fur); p.r(0, 3, 2, 1, fur);
          if (i === 2) { p.r(4, 5, 3, 2, ear); p.px(9, 6, ear); }         // spotty one
          if (i === 5) { p.r(11, 3, 3, 2, ear); p.r(4, 7, 4, 2, ear); }   // patchy one
          p.outline(INK);
        }));
      RV.art.make(this, 'ball', 5, 5, (p) => { p.circle(2, 2, 2, '#ffd166'); p.px(1, 1, '#fff6e9'); p.outline(INK); });
      RV.art.sheet(this, 'bird', 7, 4, 2, (p, i) => {
        if (i === 0) { p.px(0, 0, '#3a3550'); p.px(1, 1, '#3a3550'); p.r(2, 2, 3, 1, '#3a3550'); p.px(5, 1, '#3a3550'); p.px(6, 0, '#3a3550'); }
        else { p.r(0, 2, 7, 1, '#3a3550'); p.px(3, 1, '#3a3550'); }
      });
      RV.art.sheet(this, 'butterfly', 9, 7, 2, (p, i) => {
        if (i === 0) { p.r(0, 0, 4, 3, '#ff7aa2'); p.r(5, 0, 4, 3, '#ff7aa2'); p.r(1, 3, 3, 3, '#b9a3ff'); p.r(5, 3, 3, 3, '#b9a3ff'); }
        else { p.r(2, 1, 2, 4, '#ff7aa2'); p.r(5, 1, 2, 4, '#ff7aa2'); }
        p.r(4, 1, 1, 5, INK);
      });
      RV.art.make(this, 'leaf', 3, 2, (p) => { p.r(0, 0, 3, 2, '#e0a040'); p.px(0, 0, '#c07a20'); });
      RV.art.make(this, 'headphones', 12, 10, (p) => {
        p.r(2, 0, 8, 2, '#2b2140'); p.r(1, 1, 2, 4, '#2b2140'); p.r(9, 1, 2, 4, '#2b2140');
        p.r(0, 4, 4, 6, '#ff7aa2'); p.r(8, 4, 4, 6, '#ff7aa2'); p.outline(INK);
      });
    }

    async play(id) {
      await this.say([
        ['', 'Sunday. Cubbon Park. The only place in Bangalore where the traffic is just birds.'],
        ['rhea_park', 'No deadlines. No traffic. Just me, a book and my playlist.', 'happy'],
      ]);
      if (!this.alive(id)) return;
      this.bar.setVisible(true);
      this.exploring = true;
      this.nowT.setText('Tap anywhere to walk around. Explore!');
      await new Promise((r) => { this.leave = r; });
      if (!this.alive(id)) return;
      this.exploring = false; this.target = null;
      this.closeOverlay();
      this.bar.setVisible(false);
      await this.say([
        ['rhea_park', 'Sun\'s out.', 'happy'],
        ['rhea_park', '...I should do this more often.', 'neutral'],
      ]);
      if (!this.alive(id)) return;
      this.stopTrack(true);
      this.next();
    }

    // ── walking ─────────────────────────────────────────────────
    blocked(x, y) {
      if (x < 10 || x > WW - 10 || y < 36 || y > WH - 4) return true;
      // dog park fence (you can only get in through the gate)
      const F = DOGPARK, T = 7;
      const inX = x > F.x - T && x < F.x + F.w + T, inY = y > F.y - T && y < F.y + F.h + T;
      if (inY && (Math.abs(x - F.x) < T || Math.abs(x - (F.x + F.w)) < T)) return true;
      if (inX && Math.abs(y - F.y) < T) return true;
      if (inX && Math.abs(y - (F.y + F.h)) < T && !(x > F.gate0 && x < F.gate1)) return true;
      if (x > STALL.x && x < STALL.x + STALL.w && y > STALL.y && y < STALL.y + STALL.h) return true;
      return TREES.some(([tx, ty]) => RV.dist(x, y, tx, ty - 4) < 12);
    }

    // Coarse walkability grid + breadth-first search so she walks around the lake, buildings and trees.
    buildGrid() {
      const S = this.GS = 16;
      this.GCW = Math.ceil(WW / S); this.GCH = Math.ceil(WH / S);
      this.walkable = new Uint8Array(this.GCW * this.GCH);
      for (let r = 0; r < this.GCH; r++) for (let c = 0; c < this.GCW; c++) {
        const x = c * S + S / 2, y = r * S + S / 2;
        // a cell is walkable if its centre and a small ring around it are free
        this.walkable[r * this.GCW + c] = (!this.blocked(x, y) && !this.blocked(x - 5, y) && !this.blocked(x + 5, y) && !this.blocked(x, y - 5) && !this.blocked(x, y + 5)) ? 1 : 0;
      }
    }

    findPath(sx, sy, tx, ty) {
      const S = this.GS, W = this.GCW, H = this.GCH;
      const cell = (x, y) => [RV.clamp(Math.floor(x / S), 0, W - 1), RV.clamp(Math.floor(y / S), 0, H - 1)];
      const ok = (c, r) => c >= 0 && r >= 0 && c < W && r < H && this.walkable[r * W + c];
      const nearestOpen = (c0, r0) => {          // tapped on the lake / a building: go to the closest spot beside it
        if (ok(c0, r0)) return [c0, r0];
        for (let rad = 1; rad < 12; rad++) for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) {
          if (Math.max(Math.abs(dr), Math.abs(dc)) === rad && ok(c0 + dc, r0 + dr)) return [c0 + dc, r0 + dr];
        }
        return null;
      };
      const start = nearestOpen(...cell(sx, sy)), goal = nearestOpen(...cell(tx, ty));
      if (!start || !goal) return [];
      const prev = new Int32Array(W * H).fill(-1);
      const sIdx = start[1] * W + start[0], gIdx = goal[1] * W + goal[0];
      prev[sIdx] = sIdx;
      const q = [sIdx];
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      while (q.length) {
        const i = q.shift();
        if (i === gIdx) break;
        const c = i % W, r = (i / W) | 0;
        for (const [dc, dr] of dirs) {
          const nc = c + dc, nr = r + dr;
          if (!ok(nc, nr) || (dc && dr && (!ok(c + dc, r) || !ok(c, r + dr)))) continue;
          const ni = nr * W + nc;
          if (prev[ni] !== -1) continue;
          prev[ni] = i; q.push(ni);
        }
      }
      if (prev[gIdx] === -1) return [];
      const pts = [];
      for (let i = gIdx; i !== sIdx; i = prev[i]) pts.unshift({ x: (i % W) * S + S / 2, y: ((i / W) | 0) * S + S / 2 });
      // finish exactly where she tapped if that spot is free
      if (!this.blocked(tx, ty)) { pts.pop(); pts.push({ x: tx, y: ty }); }
      // drop waypoints that are in a straight line, so the walk looks natural
      const out = [];
      pts.forEach((p, k) => {
        const a = out[out.length - 1], b = pts[k + 1];
        if (a && b && Math.abs((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x)) < 1) return;
        out.push(p);
      });
      return out;
    }

    say1(text) {
      this.bubbleT.setText(RV.fmt(text));
      const w = Math.max(80, this.bubbleT.width + 24), h = this.bubbleT.height + 16;
      this.bubbleG.clear(); RV.ui.panelG(this.bubbleG, -w / 2, -h / 2, w, h, RV.COL.paper, RV.COL.ink);
      this.bubbleG.fillStyle(RV.hex(RV.COL.paper), 1).fillTriangle(-6, h / 2 - 2, 6, h / 2 - 2, 0, h / 2 + 8);
      this.bubble.setVisible(true).setAlpha(1);
      this.bubbleHalfW = w / 2; this.bubbleH = h;
      this.tweens.killTweensOf(this.bubble);
      this.tweens.add({ targets: this.bubble, alpha: 0, delay: 3600, duration: 500, onComplete: () => this.bubble.setVisible(false) });
    }

    update(t, dtMs) {
      const dt = Math.min(dtMs, 50) / 1000;
      // Rhea walks toward the tapped spot, sliding along anything in the way
      let moving = false;
      if (this.target && this.exploring && !this.menuOpen && !this.reading) {
        const dx = this.target.x - this.rx, dy = this.target.y - this.ry, d = Math.hypot(dx, dy);
        if (d < 3) { this.target = (this.path && this.path.length) ? this.path.shift() : null; moving = !!this.target; }
        else {
          const s = Math.min(d, 120 * dt), nx = this.rx + dx / d * s, ny = this.ry + dy / d * s;
          if (!this.blocked(nx, ny)) { this.rx = nx; this.ry = ny; moving = true; }
          else if (!this.blocked(nx, this.ry)) { this.rx = nx; moving = true; }
          else if (!this.blocked(this.rx, ny)) { this.ry = ny; moving = true; }
          else { this.target = null; this.path = []; }
          if (Math.abs(dx) > 1) this.rhea.setFlipX(dx < 0);
        }
      }
      this.rhea.walk(moving); if (!moving) this.rhea.anims.stop();
      this.rhea.setPosition(this.rx, this.ry).setDepth(this.ry / 20);
      this.phones.setPosition(this.rx, this.ry - 64).setDepth(this.ry / 20 + 0.01);
      if (this.marker.visible) { this.marker.alpha -= dt * 1.5; if (this.marker.alpha <= 0 || !this.target) this.marker.setVisible(false); }
      if (this.bubble.visible) {
        const half = this.bubbleHalfW || 60;
        this.bubble.setPosition(RV.clamp(this.rx, half + 4, WW - half - 4), this.ry - 92 - (this.bubbleH || 30) / 2);
      }

      // discoveries
      if (this.exploring) this.spots.forEach((s) => {
        const d = RV.dist(this.rx, this.ry, s.x, s.y);
        if (!s.inside && d < s.r) {
          s.inside = true; this.say1(s.text);
          if (s.sfx) RV.audio.sfx(s.sfx);
          if (s.pop) { RV.audio.sfx('coin'); RV.ui.pop(this, this.rx, this.ry - 70, s.pop, RV.COL.gold); }
        } else if (s.inside && d > s.r + 40) s.inside = false;
      });

      // dog park: dogs trot, sniff, chase the ball, and run over to Rhea when she's inside
      const F = DOGPARK, inPark = this.rx > F.x && this.rx < F.x + F.w && this.ry > F.y && this.ry < F.y + F.h;
      const b = this.ball;
      b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.97; b.vy *= 0.97;
      if (b.x < F.x + 14 || b.x > F.x + F.w - 14) b.vx = -b.vx;
      if (b.y < F.y + 14 || b.y > F.y + F.h - 14) b.vy = -b.vy;
      b.x = RV.clamp(b.x, F.x + 14, F.x + F.w - 14); b.y = RV.clamp(b.y, F.y + 14, F.y + F.h - 14); b.setDepth(b.y / 20);
      this.dogs.forEach((g, i) => {
        g.petT -= dt;
        if (i === 0) { g.tx = b.x; g.ty = b.y + 6; }                         // this one only cares about the ball
        else if (inPark && i % 2 === 0) { g.tx = this.rx + (i % 4 ? 26 : -26); g.ty = this.ry + 6; } // friendly ones follow her
        if (g.wait > 0) g.wait -= dt;
        else {
          const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy);
          if (d < 4) {
            if (i === 0) { b.vx = RV.rand(-160, 160); b.vy = RV.rand(-160, 160); g.wait = 0.6; } // got it! fetch again (silently)
            else { g.wait = RV.rand(0.5, 2.5); g.tx = RV.rand(F.x + 20, F.x + F.w - 20); g.ty = RV.rand(F.y + 26, F.y + F.h - 10); }
          } else {
            const sp = i === 0 ? 90 : g.speed;
            g.x += dx / d * Math.min(d, sp * dt); g.y += dy / d * Math.min(d, sp * dt); g.setFlipX(dx < 0);
            g.y += Math.sin(t / 60 + i) * 0.3;                                 // little bounce while running
          }
        }
        g.x = RV.clamp(g.x, F.x + 12, F.x + F.w - 12); g.y = RV.clamp(g.y, F.y + 20, F.y + F.h - 8);
        g.setDepth(g.y / 20);
        if (this.exploring && g.petT <= 0 && RV.dist(this.rx, this.ry, g.x, g.y) < 34) {
          g.petT = 9; g.wait = 1.5;
          this.say1(RV.pick(['Who\'s a good boy? YOU are!', 'Hi baby! No snacks, sorry.', 'Look at your little face!',
            'You are SO soft.', 'Okay, okay, I love you too!', 'Can I take all of you home?']));
          RV.ui.burst(this, g.x, g.y - 24, 'heart', 6, [0xffffff], { life: 900, scale: 2, minSpeed: 30, maxSpeed: 80, depth: 300 });
        }
      });
      // joggers loop along the path
      this.joggers.forEach((j) => {
        j.t = (j.t + j.sp * dt) % 1;
        const f = j.t * (PATH.length - 1), i = Math.floor(f), k = f - i;
        const [x0, y0] = PATH[i], [x1, y1] = PATH[Math.min(i + 1, PATH.length - 1)];
        j.setPosition(x0 + (x1 - x0) * k + 10, y0 + (y1 - y0) * k).setFlipX(x1 < x0).setDepth(j.y / 20);
      });
      // drifting cloud shadows
      this.cloudShadows.forEach((c, i) => { c.x += (8 + i * 3) * dt; if (c.x > WW + 120) c.x = -120; });

      // birds fly overhead, wherever the camera is
      const cam = this.cameras.main;
      this.birdT -= dt;
      if (this.birdT <= 0) {
        this.birdT = RV.rand(2.5, 5);
        const n = RV.randi(1, 3), y0 = cam.scrollY + RV.rand(30, 400), dir = Math.random() < 0.5 ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const b = this.add.sprite(dir > 0 ? -20 - i * 18 : WW + 20 + i * 18, y0 + i * 12, 'bird').setScale(3).play('flap').setDepth(300);
          b.dir = dir; b.y0 = b.y; b.ph = RV.rand(0, 6); this.birds.push(b);
        }
      }
      for (let i = this.birds.length - 1; i >= 0; i--) {
        const b = this.birds[i];
        b.x += b.dir * 55 * dt; b.ph += dt * 3; b.y = b.y0 + Math.sin(b.ph) * 6;
        if (b.x < -60 || b.x > WW + 60) { b.destroy(); this.birds.splice(i, 1); }
      }
      this.flies.forEach((f) => {
        f.ang += RV.rand(-1.5, 1.5) * dt;
        f.x += Math.cos(f.ang) * f.sp * dt; f.y += Math.sin(f.ang) * f.sp * dt;
        if (RV.dist(f.x, f.y, f.hx, f.hy) > 90) f.ang = Math.atan2(f.hy - f.y, f.hx - f.x);
        f.setDepth((f.y + 40) / 20);
      });
      this.leafT -= dt;
      if (this.leafT <= 0) {
        this.leafT = RV.rand(0.4, 1);
        const [tx, ty] = RV.pick(TREES);
        const l = RV.img(this, tx + RV.rand(-20, 20), ty - 70, 'leaf').setScale(3).setDepth((ty + 5) / 20);
        l.vy = RV.rand(14, 22); l.ph = RV.rand(0, 6); l.floor = ty + RV.rand(-10, 10); this.leaves.push(l);
      }
      for (let i = this.leaves.length - 1; i >= 0; i--) {
        const l = this.leaves[i];
        l.y += l.vy * dt; l.ph += dt * 2; l.x += Math.sin(l.ph) * 18 * dt; l.angle = Math.sin(l.ph) * 40;
        if (l.y > l.floor) { l.vy = 0; l.alpha -= dt * 0.5; if (l.alpha <= 0) { l.destroy(); this.leaves.splice(i, 1); } }
      }
      if (this.eq && this.playing) this.drawEq(t);
    }

    spawnFly() {
      // butterflies hang around the flower beds and the lawn
      const homes = [[180, 80], [80, 940], [260, 1120], [140, 600], [300, 910], [200, 1000], [100, 1100]];
      const [hx, hy] = RV.pick(homes);
      const f = this.add.sprite(hx + RV.rand(-30, 30), hy + RV.rand(-30, 30), 'butterfly').setScale(3).play('flutter');
      f.ang = RV.rand(0, Math.PI * 2); f.sp = RV.rand(18, 32); f.hx = hx; f.hy = hy;
      this.flies.push(f);
    }

    // ── overlays ────────────────────────────────────────────────
    closeOverlay() {
      if (this.overlay) { this.overlay.forEach((o) => o.destroy()); this.overlay = null; this.eq = null; }
    }

    openOverlay(title) {
      this.closeOverlay();
      this.target = null;
      const D = 460, objs = [];
      const add = (o) => { if (o.setScrollFactor) o.setScrollFactor(0); objs.push(o); return o; };
      add(this.add.rectangle(0, 0, RV.W, 548, 0x1a1423, 0.55).setOrigin(0).setDepth(D).setInteractive());
      add(RV.ui.panel(this, 16, 64, 328, 474, RV.COL.dark, RV.COL.paper).setDepth(D + 1));
      add(RV.ui.title(this, RV.W / 2, 90, title, 16, RV.COL.gold, { origin: 0.5, depth: D + 2 }));
      const x = add(RV.ui.title(this, 326, 76, 'X', 16, RV.COL.pink, { origin: [1, 0], depth: D + 2 }));
      x.setInteractive({ useHandCursor: true }).on('pointerup', () => this.closeOverlay());
      this.overlay = objs;
      return { add, D };
    }

    // book: her real PDF, page by page
    openBook() {
      this.closeOverlay();
      this.target = null;
      this.reading = true;
      RV.audio.sfx('select');
      this.input.enabled = false;               // the park ignores every tap while the book is open
      RV.pdfReader.open(Object.assign({}, BOOK, {
        onClose: () => { this.reading = false; if (this.sys.isActive()) this.input.enabled = true; },
      }));
    }

    // music
    openMusic() {
      const { add, D } = this.openOverlay('PLAYLIST');
      this.trackRows = PLAYLIST.map((tr, i) => {
        const y = 122 + i * 29;
        const row = add(this.add.container(RV.W / 2, y).setDepth(D + 2));
        const g = this.add.graphics();
        row.add([g,
          RV.ui.text(this, -142, 0, tr.title, 20, RV.COL.paper, { origin: [0, 0.5] }),
          // long title + long artist would collide: shorten the artist's first name ("R. Montgomery")
          RV.ui.text(this, 104, 0, tr.title.length + tr.artist.length > 30
            ? tr.artist.split(' ').map((w, k, a) => (k < a.length - 1 ? w[0] + '.' : w)).join(' ') : tr.artist,
          16, RV.COL.lav, { origin: [1, 0.5] })]);
        row.g = g;
        row.setSize(304, 26).setInteractive({ useHandCursor: true }).on('pointerup', () => this.playTrack(i));
        return row;
      });
      this.eq = add(this.add.graphics().setDepth(D + 3));
      const B = 500;
      add(RV.ui.button(this, 90, B, 80, 44, '<<', () => this.playTrack((Math.max(0, this.trackIdx) + PLAYLIST.length - 1) % PLAYLIST.length), { once: false, fill: RV.COL.plum, depth: D + 3 }));
      this.playBtn = add(RV.ui.button(this, 180, B, 90, 44, this.playing ? 'PAUSE' : 'PLAY', () => this.togglePlay(), { once: false, fill: RV.COL.rose, depth: D + 3 }));
      add(RV.ui.button(this, 270, B, 80, 44, '>>', () => this.playTrack((this.trackIdx + 1) % PLAYLIST.length), { once: false, fill: RV.COL.plum, depth: D + 3 }));
      this.drawRows();
    }

    drawRows() {
      if (!this.trackRows || !this.overlay) return;
      this.trackRows.forEach((row, i) => {
        row.g.clear();
        RV.ui.panelG(row.g, -152, -13, 304, 26, i === this.trackIdx ? RV.COL.plum : RV.COL.ink, i === this.trackIdx ? RV.COL.gold : '#4a3d5e');
      });
      if (this.playBtn && this.playBtn.label) this.playBtn.label.setText(this.playing ? 'PAUSE' : 'PLAY');
    }

    // little dancing bars on the song that's playing
    drawEq(t) {
      const g = this.eq; g.clear();
      if (this.trackIdx < 0) return;
      const y = 122 + this.trackIdx * 29;
      for (let i = 0; i < 4; i++) {
        const h = 4 + Math.abs(Math.sin(t / 150 + i * 1.3)) * 14;
        g.fillStyle(i % 2 ? 0xff7aa2 : 0xffd166, 1).fillRect(296 + i * 7, y + 9 - h, 5, h);
      }
    }

    // ── playback: the original recordings ──────────────────────
    // Routed through the game's master volume so the SOUND:OFF setting also silences songs.
    attachOutput(a) {
      const ctx = RV.audio.context();
      if (!ctx) return;
      try {
        const src = ctx.createMediaElementSource(a);
        const gain = ctx.createGain(); gain.gain.value = 0.9;
        src.connect(gain); gain.connect(RV.audio.output());
        this.fx = { src, gain };
      } catch (e) { this.fx = null; }
    }

    playTrack(i) {
      this.stopTrack(false);
      this.trackIdx = i;
      const tr = PLAYLIST[i];
      this.playing = true;

      this.nowT.setText(`Now playing: ${tr.title} - ${tr.artist}`);
      RV.audio.sfx('select');
      RV.audio.init();
      RV.audio.stopMusic();
      const a = new Audio(tr.file);
      a.preload = 'auto';
      a.addEventListener('ended', () => { if (this.audioEl === a) this.playTrack((this.trackIdx + 1) % PLAYLIST.length); });
      this.audioEl = a;
      this.attachOutput(a);
      a.play().catch(() => { if (this.audioEl === a) { this.audioEl = null; RV.audio.music('chill'); } });
      this.drawRows();
    }

    togglePlay() {
      if (this.trackIdx < 0) { this.playTrack(0); return; }
      if (this.playing) {
        this.playing = false;
        if (this.audioEl) this.audioEl.pause(); else RV.audio.stopMusic();
        this.phones.setVisible(false);
        this.nowT.setText('Paused.');
        if (this.eq) this.eq.clear();
      } else {
        this.playing = true;
  
        const tr = PLAYLIST[this.trackIdx];
        this.nowT.setText(`Now playing: ${tr.title} - ${tr.artist}`);
        if (this.audioEl) this.audioEl.play().catch(() => {}); else this.playTrack(this.trackIdx);
      }
      this.drawRows();
    }

    stopTrack(all) {
      if (this.audioEl) { this.audioEl.pause(); this.audioEl.src = ''; this.audioEl = null; }
      if (this.fx) { try { this.fx.src.disconnect(); this.fx.gain.disconnect(); } catch (e) { /* already gone */ } this.fx = null; }
      if (all) { this.playing = false; RV.audio.stopMusic(); }
    }
  });
})();
