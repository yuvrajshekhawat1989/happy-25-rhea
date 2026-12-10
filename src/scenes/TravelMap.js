// Pixel India map between chapters: train from Coimbatore to Bangalore, flight home to Arunachal.
RV.register(class TravelMap extends RV.Story {
  constructor() { super('TravelMap'); }

  build() {
    RV.audio.music('title');
    const W = RV.W;
    // Rough outline of India (lon, lat), stylised.
    const OUT = [[74.5, 37.0], [77.8, 35.5], [79.0, 32.5], [81.0, 30.2], [84.0, 27.5], [88.0, 26.5], [88.2, 27.9], [89.0, 26.8],
      [92.0, 26.9], [95.5, 29.0], [97.0, 27.8], [96.0, 27.2], [94.5, 25.5], [94.0, 23.5], [93.0, 22.0], [92.2, 23.7], [91.3, 24.0],
      [90.0, 25.2], [89.0, 25.3], [88.5, 22.0], [87.0, 21.5], [85.5, 19.8], [84.0, 18.3], [82.3, 16.6], [80.3, 15.5], [80.2, 13.2],
      [79.8, 11.0], [79.3, 10.3], [77.5, 8.1], [76.5, 9.0], [75.8, 11.5], [74.8, 12.9], [74.0, 15.0], [73.2, 17.5], [72.8, 19.5],
      [72.6, 21.3], [70.0, 20.8], [69.0, 22.3], [68.2, 23.6], [71.0, 24.6], [69.5, 26.5], [70.5, 28.0], [72.5, 29.8], [74.0, 30.8],
      [74.5, 32.0], [73.8, 33.5], [74.0, 34.5]];
    const X = (lon) => 10 + (lon - 68) * 5.4, Y = (lat) => 36 + (37.5 - lat) * 5.6;
    this.P = {
      cbe: { x: X(76.96), y: Y(11.0), name: 'COIMBATORE', ch: 'CHAPTER 1', line: 'What was I even doing here?' },
      blr: { x: X(77.59), y: Y(12.97), name: 'BANGALORE', ch: 'CHAPTER 2', line: "Don't know if I hate this city or love it way too much." },
      arp: { x: X(93.6), y: Y(27.1), name: 'ARUNACHAL', ch: 'CHAPTER 3', line: 'Home. Hills. A blank canvas.' },
    };

    if (!this.textures.exists('india')) {
      const t = this.textures.createCanvas('india', 180, 220);
      const ctx = t.context;
      ctx.fillStyle = '#7ee0b0';
      ctx.beginPath();
      OUT.forEach(([lo, la], i) => (i ? ctx.lineTo(X(lo), Y(la)) : ctx.moveTo(X(lo), Y(la))));
      ctx.closePath(); ctx.fill();
      // threshold alpha to hard pixels
      const img = ctx.getImageData(0, 0, 180, 220);
      for (let i = 0; i < img.data.length; i += 4) {
        if (img.data[i + 3] > 110) { img.data[i] = 0x7e; img.data[i + 1] = 0xe0; img.data[i + 2] = 0xb0; img.data[i + 3] = 255; } else img.data[i + 3] = 0;
      }
      ctx.putImageData(img, 0, 0);
      const p = RV.art.painter(ctx, 180, 220);
      for (let y = 0; y < 220; y += 3) for (let x = (y % 6); x < 180; x += 6) {
        const a = ctx.getImageData(x, y, 1, 1).data[3];
        if (a) p.px(x, y, '#6cc99d');
      }
      p.outline('#2b2140');
      t.refresh();
    }

    RV.art.make(this, 'bg_sea', 180, 320, (p) => {
      p.grad(0, 0, 180, 320, ['#1f3b6b', '#2a5a8f', '#2f6aa3']);
      for (let i = 0; i < 60; i++) { const x = RV.randi(0, 176), y = RV.randi(0, 316); p.r(x, y, 3, 1, '#4a86c5'); }
    });
    RV.img(this, 0, 0, 'bg_sea').setOrigin(0);
    RV.img(this, 0, 40, 'india').setOrigin(0);

    const to = this.P[this.sceneData.to];
    // place markers
    Object.entries(this.P).forEach(([k, pl]) => {
      const visited = k === this.sceneData.to || k === this.sceneData.from;
      this.add.circle(pl.x * 2, 40 + pl.y * 2, 4, visited ? 0xffd166 : 0x2b2140).setStrokeStyle(2, 0x1a1423);
    });
    this.card = this.add.container(W / 2, 520);
    const g = this.add.graphics(); RV.ui.panelG(g, -160, -70, 320, 140, RV.COL.dark, RV.COL.paper);
    this.card.add([
      g,
      RV.ui.title(this, 0, -44, to.ch, 8, RV.COL.pink, { origin: 0.5 }),
      RV.ui.title(this, 0, -16, to.name, 16, RV.COL.gold, { origin: 0.5 }),
      RV.ui.text(this, 0, 18, to.line, 22, RV.COL.paper, { origin: 0.5, align: 'center', wrap: 290 }),
    ]);
    this.card.alpha = 0;
  }

  async play(id) {
    const d = this.sceneData, to = this.P[d.to], from = d.from ? this.P[d.from] : null;
    const sx = (p) => p.x * 2, sy = (p) => 40 + p.y * 2;
    await this.wait(400);
    if (from && d.mode) {
      const key = d.mode === 'flight' ? 'plane' : 'train';
      const v = RV.img(this, sx(from), sy(from), key).setDepth(10);
      const trail = this.add.graphics().setDepth(9);
      const midX = (sx(from) + sx(to)) / 2, midY = Math.min(sy(from), sy(to)) - (d.mode === 'flight' ? 90 : 20);
      const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(sx(from), sy(from)), new Phaser.Math.Vector2(midX, midY), new Phaser.Math.Vector2(sx(to), sy(to)));
      RV.audio.sfx(d.mode === 'flight' ? 'plane' : 'whoosh');
      const o = { t: 0 };
      await this.tween({
        targets: o, t: 1, duration: d.mode === 'flight' ? 2600 : 1800, ease: 'Sine.inOut',
        onUpdate: () => {
          const pt = curve.getPoint(o.t), nx = curve.getPoint(Math.min(1, o.t + 0.02));
          v.setPosition(pt.x, pt.y);
          v.setFlipX(nx.x < pt.x);
          if (d.mode === 'flight') v.setAngle(Phaser.Math.RadToDeg(Math.atan2(nx.y - pt.y, Math.abs(nx.x - pt.x))) * (nx.x < pt.x ? -1 : 1));
          trail.fillStyle(0xfff6e9, 1).fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
        },
      });
    }
    if (!this.alive(id)) return;
    const pin = RV.img(this, sx(to), sy(to) - 60, 'pin').setOrigin(0.5, 1).setScale(3).setDepth(12);
    RV.audio.sfx('pop');
    await this.tween({ targets: pin, y: sy(to), duration: 500, ease: 'Bounce.out' });
    await this.tween({ targets: this.card, alpha: 1, y: 500, duration: 400, ease: 'Back.out' });
    if (!this.alive(id)) return;
    await this.tap('TAP TO CONTINUE', 615);
    if (!this.alive(id)) return;
    this.next();
  }
});
