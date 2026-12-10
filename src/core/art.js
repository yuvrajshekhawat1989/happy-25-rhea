// Pixel-art helpers: draw into canvas textures at 1x, display at RV.PX scale.
(function (RV) {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function painter(ctx, w, h, ox, oy) {
    ox = ox || 0; oy = oy || 0;
    const R = Math.round;
    const p = {
      ctx, w, h,
      r(x, y, ww, hh, c) { if (!c) return; ctx.fillStyle = c; ctx.fillRect(R(x), R(y), R(ww), R(hh)); },
      px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(R(x), R(y), 1, 1); },
      ellipse(cx, cy, rx, ry, c) {
        ctx.fillStyle = c;
        for (let y = -ry; y <= ry; y++) {
          const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5)))));
          ctx.fillRect(R(cx - span), R(cy + y), span * 2 + 1, 1);
        }
      },
      circle(cx, cy, rad, c) { this.ellipse(cx, cy, rad, rad, c); },
      line(x0, y0, x1, y1, c) {
        x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
        ctx.fillStyle = c;
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let err = dx + dy;
        for (;;) {
          ctx.fillRect(x0, y0, 1, 1);
          if (x0 === x1 && y0 === y1) break;
          const e2 = 2 * err;
          if (e2 >= dy) { err += dy; x0 += sx; }
          if (e2 <= dx) { err += dx; y0 += sy; }
        }
      },
      // Each string row, each char looked up in pal (missing/space/. = transparent).
      map(rows, pal, x0, y0) {
        x0 = x0 || 0; y0 = y0 || 0;
        rows.forEach((row, y) => {
          for (let x = 0; x < row.length; x++) {
            const c = pal[row[x]];
            if (c) { ctx.fillStyle = c; ctx.fillRect(x0 + x, y0 + y, 1, 1); }
          }
        });
      },
      dither(x, y, ww, hh, c, phase) {
        ctx.fillStyle = c;
        for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) if (((i + j + (phase || 0)) & 1) === 0) ctx.fillRect(x + i, y + j, 1, 1);
      },
      // Vertical gradient through a list of colours, ordered-dithered for a retro look.
      grad(x, y, ww, hh, cols) {
        const n = cols.length - 1;
        for (let j = 0; j < hh; j++) {
          const t = (j / Math.max(1, hh - 1)) * n;
          const i0 = Math.min(n - 1, Math.floor(t));
          const f = t - i0;
          if (f < 0.03 || f > 0.97) { ctx.fillStyle = f > 0.5 ? cols[i0 + 1] : cols[i0]; ctx.fillRect(x, y + j, ww, 1); continue; }
          for (let i = 0; i < ww; i++) {
            const th = (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16;
            ctx.fillStyle = f > th ? cols[i0 + 1] : cols[i0];
            ctx.fillRect(x + i, y + j, 1, 1);
          }
        }
      },
      // 1px outline around every opaque pixel.
      outline(c) {
        const img = ctx.getImageData(ox, oy, w, h).data;
        const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : img[(y * w + x) * 4 + 3];
        ctx.fillStyle = c || RV.INK;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (A(x, y) === 0 && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) ctx.fillRect(x, y, 1, 1);
        }
      },
    };
    return p;
  }

  RV.art = {
    painter,
    // Single-frame texture.
    make(scene, key, w, h, fn) {
      if (scene.textures.exists(key)) return key;
      const t = scene.textures.createCanvas(key, w, h);
      fn(painter(t.context, w, h, 0, 0));
      t.refresh();
      return key;
    },
    // Horizontal strip of n frames named 0..n-1.
    sheet(scene, key, fw, fh, n, fn) {
      if (scene.textures.exists(key)) return key;
      const t = scene.textures.createCanvas(key, fw * n, fh);
      const ctx = t.context;
      for (let i = 0; i < n; i++) {
        ctx.save(); ctx.translate(i * fw, 0);
        fn(painter(ctx, fw, fh, i * fw, 0), i);
        ctx.restore();
        t.add(i, 0, i * fw, 0, fw, fh);
      }
      t.refresh();
      return key;
    },
  };

  RV.img = (scene, x, y, key, frame) => scene.add.image(x, y, key, frame).setScale(RV.PX);
  RV.spr = (scene, x, y, key, frame) => scene.add.sprite(x, y, key, frame).setScale(RV.PX);
})(RV);
