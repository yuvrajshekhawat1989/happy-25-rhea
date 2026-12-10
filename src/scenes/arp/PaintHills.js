// Level 12: match the reference painting of Arunachal hills at sunrise (>= 80% of regions right).
RV.register(class PaintHills extends RV.Level {
  constructor() { super('PaintHills'); }

  meta() {
    return {
      title: 'PAINT THE HILLS',
      music: 'arp',
      bg: '#3d2c5e',
      how: 'Pick a colour, then tap an area of the canvas to fill it.\n\nMatch the small reference painting. Some colours look alike, so look closely.\n\nPress DONE. You need 80% right before time runs out.',
      intro: [
        ['', 'Arunachal Pradesh. Home. The hills look the same. You don\'t.'],
        ['rhea', 'I don\'t know what\'s next. So... I\'m going to paint.', 'neutral'],
        ['rhea', 'The hills it is. They\'ve been posing for me for years.', 'happy'],
      ],
      outro: [
        ['rhea', 'It\'s not perfect. But it\'s mine.', 'happy'],
        ['', 'It went straight on the fridge. Next to her Class 3 drawing of a cat.'],
      ],
    };
  }

  build() {
    const GW = 36, GH = 40;
    this.GW = GW; this.GH = GH;
    this.TARGET = ['#6b4c9a', '#ff9a62', '#ffe66d', '#b7a6d8', '#5d6fa3', '#2f6b4f', '#8fce6b', '#7cc6ff', '#fff6e9', '#c0392b', '#1f4d3a'];
    this.PALETTE = ['#6b4c9a', '#b7a6d8', '#ffb3c6', '#ff9a62', '#ffe66d', '#fff6e9',
      '#7cc6ff', '#5d6fa3', '#3d5a80', '#8fce6b', '#2f6b4f', '#1f4d3a', '#c0392b'];
    // region map
    const reg = [];
    for (let y = 0; y < GH; y++) {
      reg.push([]);
      for (let x = 0; x < GW; x++) {
        const hf = 17 + 3 * Math.sin(x * 0.25) + 2 * Math.sin(x * 0.55 + 1);
        const hm = 22 + 3 * Math.sin(x * 0.18 + 2) + 1.5 * Math.sin(x * 0.6);
        const hn = 28 + 2 * Math.sin(x * 0.3 + 0.5);
        let r;
        if (y >= 32) {
          r = 6;
          const rc = 6 + (y - 32) * 2.2, rw = 2 + (y - 32) * 0.4;
          if (Math.abs(x - rc) < rw) r = 7;
          [[29, 32], [33, 33], [14, 34]].forEach(([tx, ty]) => { if (y >= ty && y <= ty + 5 && Math.abs(x - tx) <= (y - ty) / 2 + 0.5) r = 10; });
        } else if (y >= hn) r = 5;
        else if (y >= hm) r = 4;
        else if (y >= hf) r = 3;
        else if ((x - 24) * (x - 24) + (y - 13) * (y - 13) <= 17) r = 2;
        else r = y < 9 ? 0 : 1;
        // monastery on the near hill
        if (y >= 26 && y <= 29 && x >= 23 && x <= 27) r = 8;
        if ((y === 24 && x >= 24 && x <= 26) || (y === 25 && x >= 22 && x <= 28)) r = 9;
        reg[y].push(r);
      }
    }
    this.reg = reg;
    this.painted = new Array(this.TARGET.length).fill(null);

    // big canvas
    this.SC = 7; this.CX = (RV.W - GW * this.SC) / 2; this.CY = 150;
    if (this.textures.exists('paint_canvas')) this.textures.remove('paint_canvas');
    this.canvasTex = this.textures.createCanvas('paint_canvas', GW, GH);
    this.canvasImg = this.add.image(this.CX, this.CY, 'paint_canvas').setOrigin(0).setScale(this.SC);
    const fr = this.add.graphics();
    fr.fillStyle(0x8b5a2b, 1).fillRect(this.CX - 8, this.CY - 8, GW * this.SC + 16, GH * this.SC + 16);
    fr.setDepth(-1);
    // reference
    if (!this.textures.exists('paint_ref')) {
      const t = this.textures.createCanvas('paint_ref', GW, GH);
      this.renderTo(t.context, (r) => this.TARGET[r], false); t.refresh();
    }
    this.add.graphics().fillStyle(0xfff6e9, 1).fillRect(RV.W - 92, 50, 84, 92);
    this.add.image(RV.W - 86, 56, 'paint_ref').setOrigin(0).setScale(2);
    RV.ui.title(this, 12, 56, 'MATCH THE', 8, RV.COL.paper);
    RV.ui.title(this, 12, 72, 'REFERENCE', 8, RV.COL.gold);
    RV.ui.text(this, 12, 92, 'Look closely.', 20, RV.COL.paper);
    this.redraw();

    // palette
    this.sel = 0;
    this.selG = this.add.graphics().setDepth(5);
    const per = 7, sw = 44, sh = 34, px0 = (RV.W - per * (sw + 4)) / 2;
    this.swatches = this.PALETTE.map((c, i) => {
      const x = px0 + (i % per) * (sw + 4), y = 452 + Math.floor(i / per) * (sh + 6);
      const r = this.add.rectangle(x, y, sw, sh, RV.hex(c)).setOrigin(0).setStrokeStyle(2, 0x1a1423);
      return { x, y, w: sw, h: sh, c };
    });
    this.drawSel();
    this.doneBtn = RV.ui.button(this, RV.W / 2, 560, 180, 44, 'DONE', () => this.submit(), { once: false, fill: '#2e9e5b' });

    this.timeLeft = 75;
    this.hud = RV.ui.hud(this, 'PAINT THE HILLS');
    this.hud.setTime(this.timeLeft); this.hud.setInfo('Pick a colour, tap to fill');

    this.input.on('pointerdown', (p) => {
      if (!this.running) return;
      const sw2 = this.swatches.findIndex((s) => RV.inRect(p.x, p.y, s));
      if (sw2 >= 0) { this.sel = sw2; this.drawSel(); RV.audio.sfx('blip'); return; }
      const gx = Math.floor((p.x - this.CX) / this.SC), gy = Math.floor((p.y - this.CY) / this.SC);
      if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return;
      const r = this.reg[gy][gx];
      this.painted[r] = this.PALETTE[this.sel];
      RV.audio.sfx('pop');
      this.redraw();
    });
  }

  drawSel() {
    const s = this.swatches[this.sel];
    this.selG.clear().lineStyle(4, 0xffd166, 1).strokeRect(s.x - 3, s.y - 3, s.w + 6, s.h + 6);
  }

  renderTo(ctx, colorOf, borders) {
    for (let y = 0; y < this.GH; y++) for (let x = 0; x < this.GW; x++) {
      const r = this.reg[y][x];
      let col = colorOf(r);
      const edge = borders && ((x > 0 && this.reg[y][x - 1] !== r) || (y > 0 && this.reg[y - 1][x] !== r));
      if (edge) col = RV.shade(col, 0.78);
      ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1);
    }
  }

  redraw() {
    this.renderTo(this.canvasTex.context, (r) => this.painted[r] || '#ece4d4', true);
    this.canvasTex.refresh();
  }

  accuracy() {
    let ok = 0;
    this.TARGET.forEach((c, i) => { if (this.painted[i] === c) ok++; });
    return ok / this.TARGET.length;
  }

  submit() {
    if (!this.running) return;
    const a = this.accuracy(), pct = Math.round(a * 100);
    if (a >= 0.8) {
      this.win(`Accuracy: ${pct}%. Gallery-worthy. Fridge-worthy, at least.`, { label: 'SAVE PAINTING', cb: () => this.savePainting() });
    } else {
      this.lose(`Accuracy: ${pct}%. You needed 80%. The hills are a little offended.`);
    }
  }

  savePainting() {
    try {
      const c = document.createElement('canvas');
      const S = 16; c.width = this.GW * S; c.height = this.GH * S;
      const ctx = c.getContext('2d');
      for (let y = 0; y < this.GH; y++) for (let x = 0; x < this.GW; x++) {
        ctx.fillStyle = this.painted[this.reg[y][x]] || '#ece4d4'; ctx.fillRect(x * S, y * S, S, S);
      }
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png'); a.download = RV.NAME.toLowerCase() + '-hills.png';
      document.body.appendChild(a); a.click(); a.remove();
      RV.audio.sfx('coin');
    } catch (e) { console.warn('Could not save painting', e); }
  }

  tick(dt) {
    this.timeLeft -= dt;
    this.hud.setTime(this.timeLeft);
    if (this.timeLeft <= 0) {
      const a = this.accuracy();
      if (a >= 0.8) this.submit();
      else this.lose(`Time's up. Accuracy: ${Math.round(a * 100)}%. You needed 80%.`);
    }
  }
});
