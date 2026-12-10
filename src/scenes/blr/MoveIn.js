// Level 9: block-fitting puzzle. Fit all furniture into the apartment before the movers leave.
RV.register(class MoveIn extends RV.Level {
  constructor() { super('MoveIn'); }

  meta() {
    return {
      title: 'MOVE-IN DAY',
      music: 'blr',
      bg: '#3d2c5e',
      how: 'Drag furniture from the tray onto the floor plan.\nTap a piece to rotate it.\nDrag a placed piece to move it.\n\nEvery piece must fit. The movers leave in 22 seconds!',
      intro: [
        ['', 'First salary. First apartment. Zero furniture skills.'],
        ['rhea', 'My own place! A bed, a bookshelf, a desk for writing...', 'happy'],
        ['', 'The movers leave in 22 seconds. Everything has to fit.'],
        ['rhea', 'Everything?', 'shocked'],
      ],
      outro: [
        ['rhea', 'It fits. It ALL fits. I\'m basically an architect now.', 'happy'],
        ['', 'The bookshelf was full within a week.'],
      ],
    };
  }

  build() {
    this.GC = 5; this.GR = 6; this.CELL = 52;
    this.GX = (RV.W - this.GC * this.CELL) / 2; this.GY = 64;
    this.BLOCKED = { '2,4': 'PILLAR', '4,5': 'DOOR' };
    // shapes in their tray orientation; several need rotating to fit
    this.DEFS = [
      { name: 'BED', color: '#ff7aa2', cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] },
      { name: 'WARDROBE', color: '#b5654a', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
      { name: 'BOOKS', color: '#7cc6ff', cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
      { name: 'SOFA', color: '#7ee0b0', cells: [[0, 0], [1, 0], [2, 0]] },
      { name: 'DESK', color: '#ffd166', cells: [[0, 0], [1, 0], [2, 0]] },
      { name: 'STUDY', color: '#b9a3ff', cells: [[0, 0], [1, 0], [1, 1]] },
      { name: 'TV', color: '#8b8b9e', cells: [[0, 0], [1, 0]] },
      { name: 'KITCHEN', color: '#ff9f1c', cells: [[0, 0], [0, 1], [0, 2]] },
    ];

    const g = this.add.graphics();
    g.fillStyle(RV.hex('#2b2140'), 1).fillRect(this.GX - 8, this.GY - 8, this.GC * this.CELL + 16, this.GR * this.CELL + 16);
    for (let r = 0; r < this.GR; r++) for (let c = 0; c < this.GC; c++) {
      const x = this.GX + c * this.CELL, y = this.GY + r * this.CELL;
      g.fillStyle(RV.hex((r + c) % 2 ? '#c9a27a' : '#d4b088'), 1).fillRect(x, y, this.CELL, this.CELL);
      g.fillStyle(RV.hex('#b8906a'), 1).fillRect(x, y + this.CELL - 2, this.CELL, 2);
      const b = this.BLOCKED[c + ',' + r];
      if (b) {
        g.fillStyle(RV.hex(b === 'DOOR' ? '#6b4226' : '#8b8b9e'), 1).fillRect(x + 2, y + 2, this.CELL - 4, this.CELL - 4);
        RV.ui.text(this, x + this.CELL / 2, y + this.CELL / 2, b, 16, RV.COL.paper, { origin: 0.5 });
      }
    }
    this.ghost = this.add.graphics().setDepth(5);
    g.fillStyle(RV.hex('#2b2140'), 1).fillRect(0, 400, RV.W, 240);
    g.fillStyle(RV.hex(RV.COL.paper), 1).fillRect(0, 400, RV.W, 2);
    RV.ui.title(this, 12, 408, 'TRAY', 8, RV.COL.gold);

    this.pieces = this.DEFS.map((d, i) => {
      const pc = { def: d, cells: d.cells.map((c) => c.slice()), placed: null, slot: i };
      pc.g = this.add.graphics().setDepth(10);
      pc.label = RV.ui.text(this, 0, 0, d.name, 16, RV.COL.ink, { origin: 0.5 }).setDepth(11);
      this.drawTray(pc);
      return pc;
    });

    this.timeLeft = 22;   // tight on purpose: a fast run finishes with ~3-4s left
    this.hud = RV.ui.hud(this, 'MOVE-IN DAY');
    this.hud.setTime(this.timeLeft); this.updateInfo();

    this.drag = null;
    this.input.on('pointerdown', (p) => {
      if (!this.running) return;
      const pc = this.pieceAt(p.x, p.y);
      if (!pc) return;
      this.drag = { pc, sx: p.x, sy: p.y, moved: false, from: pc.placed };
    });
    this.input.on('pointermove', (p) => {
      if (!this.drag || !this.running || !p.isDown) return;
      const d = this.drag;
      if (!d.moved && Math.hypot(p.x - d.sx, p.y - d.sy) > 8) {
        d.moved = true;
        if (d.pc.placed) { d.pc.placed = null; this.updateInfo(); }
        RV.audio.sfx('blip');
      }
      if (d.moved) this.drawDragging(d.pc, p.x, p.y);
    });
    this.input.on('pointerup', (p) => {
      if (!this.drag || !this.running) return;
      const d = this.drag; this.drag = null; this.ghost.clear();
      if (!d.moved) { this.rotate(d.pc); return; }
      const spot = this.snap(d.pc, p.x, p.y);
      if (spot && this.fits(d.pc, d.pc.cells, spot.c, spot.r)) {
        d.pc.placed = spot; RV.audio.sfx('pop'); this.drawPlaced(d.pc);
        this.updateInfo(); this.checkWin();
      } else {
        RV.audio.sfx('wrong');
        if (d.from && this.fits(d.pc, d.pc.cells, d.from.c, d.from.r)) { d.pc.placed = d.from; this.drawPlaced(d.pc); } else { d.pc.placed = null; this.drawTray(d.pc); }
        this.updateInfo();
      }
    });
  }

  updateInfo() {
    const n = this.pieces.filter((p) => p.placed).length;
    this.hud.setInfo(`Placed ${n}/${this.pieces.length}`);
  }

  bounds(cells) {
    let mx = 0, my = 0;
    cells.forEach(([x, y]) => { mx = Math.max(mx, x); my = Math.max(my, y); });
    return { w: mx + 1, h: my + 1 };
  }

  slotCenter(i) { return { x: 46 + (i % 4) * 89, y: 470 + Math.floor(i / 4) * 100 }; }

  drawCells(pc, ox, oy, size, alpha) {
    const g = pc.g; g.clear();
    const col = RV.hex(pc.def.color), dark = RV.hex(RV.shade(pc.def.color, 0.7));
    pc.cells.forEach(([x, y]) => {
      g.fillStyle(dark, alpha).fillRect(ox + x * size, oy + y * size, size, size);
      g.fillStyle(col, alpha).fillRect(ox + x * size + 2, oy + y * size + 2, size - 4, size - 4);
    });
    const b = this.bounds(pc.cells);
    pc.label.setPosition(ox + (b.w * size) / 2, oy + (pc.cells[0][1] * size) + size / 2);
    const [fx, fy] = pc.cells[0];
    pc.label.setPosition(ox + fx * size + size / 2, oy + fy * size + size / 2);
    pc.label.setFontSize(size >= 40 ? 16 : 12).setVisible(size >= 40);
    pc.box = { x: ox, y: oy, size };
  }

  drawTray(pc) {
    const s = 18, b = this.bounds(pc.cells), c = this.slotCenter(pc.slot);
    pc.g.setDepth(10); pc.label.setDepth(11);
    this.drawCells(pc, c.x - (b.w * s) / 2, c.y - (b.h * s) / 2, s, 1);
  }

  drawPlaced(pc) {
    pc.g.setDepth(10); pc.label.setDepth(11);
    this.drawCells(pc, this.GX + pc.placed.c * this.CELL, this.GY + pc.placed.r * this.CELL, this.CELL, 1);
  }

  drawDragging(pc, px, py) {
    const b = this.bounds(pc.cells), s = this.CELL;
    pc.g.setDepth(30); pc.label.setDepth(31);
    const ox = px - (b.w * s) / 2, oy = py - (b.h * s) / 2 - 50;
    this.drawCells(pc, ox, oy, s, 0.85);
    const spot = this.snap(pc, px, py);
    this.ghost.clear();
    if (spot) {
      const ok = this.fits(pc, pc.cells, spot.c, spot.r);
      this.ghost.fillStyle(ok ? 0x7ee0b0 : 0xff4d4d, 0.45);
      pc.cells.forEach(([x, y]) => {
        const c = spot.c + x, r = spot.r + y;
        if (c >= 0 && r >= 0 && c < this.GC && r < this.GR) this.ghost.fillRect(this.GX + c * s, this.GY + r * s, s, s);
      });
    }
  }

  snap(pc, px, py) {
    const b = this.bounds(pc.cells), s = this.CELL;
    const ox = px - (b.w * s) / 2, oy = py - (b.h * s) / 2 - 50;
    const c = Math.round((ox - this.GX) / s), r = Math.round((oy - this.GY) / s);
    if (c + b.w <= 0 || r + b.h <= 0 || c >= this.GC || r >= this.GR) return null;
    return { c, r };
  }

  fits(pc, cells, c0, r0) {
    return cells.every(([x, y]) => {
      const c = c0 + x, r = r0 + y;
      if (c < 0 || r < 0 || c >= this.GC || r >= this.GR) return false;
      if (this.BLOCKED[c + ',' + r]) return false;
      return !this.pieces.some((o) => o !== pc && o.placed && o.cells.some(([ox, oy]) => o.placed.c + ox === c && o.placed.r + oy === r));
    });
  }

  rotated(cells) {
    const rot = cells.map(([x, y]) => [-y, x]);
    const minX = Math.min(...rot.map((c) => c[0])), minY = Math.min(...rot.map((c) => c[1]));
    return rot.map(([x, y]) => [x - minX, y - minY]);
  }

  rotate(pc) {
    const next = this.rotated(pc.cells);
    RV.audio.sfx('blip');
    if (pc.placed) {
      if (this.fits(pc, next, pc.placed.c, pc.placed.r)) { pc.cells = next; this.drawPlaced(pc); }
      else { pc.cells = next; pc.placed = null; this.drawTray(pc); this.updateInfo(); }
    } else { pc.cells = next; this.drawTray(pc); }
  }

  pieceAt(x, y) {
    for (const pc of this.pieces) {
      const b = pc.box; if (!b) continue;
      const hit = pc.cells.some(([cx, cy]) => RV.inRect(x, y, { x: b.x + cx * b.size - 4, y: b.y + cy * b.size - 4, w: b.size + 8, h: b.size + 8 }));
      if (hit) return pc;
    }
    return null;
  }

  checkWin() {
    if (this.pieces.every((p) => p.placed)) this.win(`Everything fits, with ${Math.ceil(this.timeLeft)}s before the movers leave.`);
  }

  tick(dt) {
    this.timeLeft -= dt;
    this.hud.setTime(this.timeLeft);
    if (this.timeLeft <= 0) {
      this.ghost.clear();
      this.lose('The movers left. Your sofa is still on the street. A cow is sitting on it.');
    }
  }
});
