// Art Studio: a simple MS-Paint-style square canvas + her art gallery.
// RV.artStudio.open({ gallery: [{ src, title }], onClose })
// Drawings she saves are kept in this browser (localStorage) and show up in the gallery next to her real artworks.
(function (RV) {
  const STORE = 'rheaverse_gallery_v1';
  const SIZE = 800;                       // square canvas, in pixels
  const SAVE_SIZE = 640;                  // saved drawings are stored a little smaller to fit the browser's storage
  const COLORS = ['#1a1423', '#ffffff', '#8b8b9e', '#e63946', '#ff7aa2', '#ff9f1c', '#ffd166', '#5fd068', '#2f7a44',
    '#7cc6ff', '#2e86ab', '#7a4fb0', '#8b5a2b', '#f2d2b6'];
  const SIZES = { S: 6, M: 16, L: 36 };

  const css = `
  #rv-studio{position:fixed;top:0;left:0;right:0;bottom:0;z-index:20;background:#1a1423;display:flex;flex-direction:column;color:#fff6e9;font-family:'VT323',monospace;user-select:none;-webkit-user-select:none}
  #rv-studio button{font-family:'Press Start 2P',monospace;font-size:9px;color:#fff6e9;background:#3d2c5e;border:3px solid #fff6e9;padding:9px 8px;cursor:pointer;line-height:1}
  #rv-studio button.on{background:#e2557a}
  #rv-studio .hd{display:flex;align-items:center;gap:6px;padding:8px 10px;background:#2b2140;border-bottom:3px solid #fff6e9}
  #rv-studio .ttl{font-family:'Press Start 2P',monospace;font-size:11px;color:#ffd166;flex:1}
  #rv-studio .done{background:#2e9e5b}
  #rv-studio .body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:10px}
  #rv-studio .draw{display:flex;flex-direction:column;align-items:center;gap:8px}
  #rv-studio canvas.paper{background:#fff;box-shadow:0 0 0 3px #fff6e9,6px 6px 0 #00000066;touch-action:none;width:100%;max-width:min(560px,58vh);aspect-ratio:1/1;height:auto}
  #rv-studio .row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:560px}
  #rv-studio .sw{width:30px;height:30px;border:3px solid #1a1423;box-shadow:0 0 0 2px #fff6e9;padding:0;cursor:pointer}
  #rv-studio .sw.on{box-shadow:0 0 0 3px #ffd166;transform:scale(1.12)}
  #rv-studio input[type=color]{width:34px;height:34px;border:3px solid #fff6e9;padding:0;background:none}
  #rv-studio .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;max-width:560px;margin:0 auto}
  #rv-studio .card{background:#2b2140;border:3px solid #fff6e9;padding:6px;cursor:pointer}
  #rv-studio .card img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#fff}
  #rv-studio .card div{font-size:20px;text-align:center;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #rv-studio h3{font-family:'Press Start 2P',monospace;font-size:10px;color:#ff7aa2;margin:14px 0 8px;text-align:center}
  #rv-studio .empty{text-align:center;font-size:22px;color:#b9a3ff;padding:8px}
  #rv-studio .view{position:absolute;top:0;left:0;right:0;bottom:0;background:#1a1423f2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px}
  #rv-studio .view img{max-width:100%;max-height:70vh;aspect-ratio:1/1;object-fit:contain;background:#fff;box-shadow:0 0 0 3px #fff6e9}
  #rv-studio .view .cap{font-size:26px}
  #rv-studio .toast{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);background:#2e9e5b;border:3px solid #fff6e9;padding:8px 14px;font-size:22px;opacity:0;transition:opacity .25s;pointer-events:none}
  #rv-studio .toast.show{opacity:1}`;

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function loadSaved() { try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch (e) { return []; } }
  function storeSaved(list) { localStorage.setItem(STORE, JSON.stringify(list)); }   // may throw if storage is full

  RV.artStudio = {
    open(opts) {
      if (document.getElementById('rv-studio')) return;
      if (!document.getElementById('rv-studio-css')) { const st = el('style'); st.id = 'rv-studio-css'; st.textContent = css; document.head.appendChild(st); }
      const root = el('div'); root.id = 'rv-studio';
      const hd = el('div', 'hd');
      const tabDraw = el('button', 'on', 'DRAW'), tabGal = el('button', '', 'GALLERY'), done = el('button', 'done', 'DONE');
      hd.appendChild(el('div', 'ttl', 'ART STUDIO')); hd.appendChild(tabDraw); hd.appendChild(tabGal); hd.appendChild(done);
      const body = el('div', 'body');
      const toast = el('div', 'toast');
      root.appendChild(hd); root.appendChild(body); root.appendChild(toast);
      const host = document.fullscreenElement || document.webkitFullscreenElement || document.getElementById('game') || document.body;
      host.appendChild(root);
      // keep every tap inside the studio (the game listens on the whole window)
      ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointermove', 'pointerup', 'wheel']
        .forEach((ev) => root.addEventListener(ev, (e) => e.stopPropagation()));

      const say = (msg, bad) => { toast.textContent = msg; toast.style.background = bad ? '#c9184a' : '#2e9e5b'; toast.classList.add('show'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('show'), 1800); };

      // ── DRAW ───────────────────────────────────────────────
      const draw = el('div', 'draw');
      const paper = el('canvas', 'paper'); paper.width = SIZE; paper.height = SIZE;
      const ctx = paper.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, SIZE, SIZE);
      let tool = 'brush', color = '#1a1423', size = SIZES.M;
      const undo = [];
      const snapshot = () => { undo.push(ctx.getImageData(0, 0, SIZE, SIZE)); if (undo.length > 8) undo.shift(); };

      const tools = el('div', 'row');
      const mkBtn = (label, on, fn) => { const b = el('button', on ? 'on' : '', label); b.onclick = fn; tools.appendChild(b); return b; };
      const toolBtns = {};
      const pickTool = (t) => { tool = t; Object.entries(toolBtns).forEach(([k, b]) => b.classList.toggle('on', k === t)); };
      toolBtns.brush = mkBtn('BRUSH', true, () => pickTool('brush'));
      toolBtns.eraser = mkBtn('ERASER', false, () => pickTool('eraser'));
      toolBtns.fill = mkBtn('FILL', false, () => pickTool('fill'));
      const sizeBtns = {};
      Object.keys(SIZES).forEach((k) => { sizeBtns[k] = mkBtn(k, k === 'M', () => { size = SIZES[k]; Object.entries(sizeBtns).forEach(([kk, b]) => b.classList.toggle('on', kk === k)); }); });

      const palette = el('div', 'row');
      const swatches = COLORS.map((c) => {
        const s = el('button', 'sw' + (c === color ? ' on' : '')); s.style.background = c;
        s.onclick = () => { color = c; swatches.forEach((x) => x.classList.toggle('on', x === s)); if (tool === 'eraser') pickTool('brush'); };
        palette.appendChild(s); return s;
      });
      const custom = el('input'); custom.type = 'color'; custom.value = '#ff7aa2';
      custom.oninput = () => { color = custom.value; swatches.forEach((x) => x.classList.remove('on')); if (tool === 'eraser') pickTool('brush'); };
      palette.appendChild(custom);

      const actions = el('div', 'row');
      const act = (label, fn, bg) => { const b = el('button', '', label); if (bg) b.style.background = bg; b.onclick = fn; actions.appendChild(b); return b; };
      act('UNDO', () => { const s = undo.pop(); if (s) ctx.putImageData(s, 0, 0); });
      act('CLEAR', () => { snapshot(); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, SIZE, SIZE); });
      act('SAVE TO GALLERY', () => {
        const small = document.createElement('canvas'); small.width = SAVE_SIZE; small.height = SAVE_SIZE;
        small.getContext('2d').drawImage(paper, 0, 0, SAVE_SIZE, SAVE_SIZE);
        const list = loadSaved();
        list.unshift({ id: Date.now(), title: 'My drawing #' + (list.length + 1), data: small.toDataURL('image/jpeg', 0.85) });
        try { storeSaved(list); say('Saved to your gallery!'); RV.audio.sfx('coin'); }
        catch (e) { say('Gallery is full. Delete an old drawing first.', true); }
      }, '#2e9e5b');

      draw.appendChild(paper); draw.appendChild(palette); draw.appendChild(tools); draw.appendChild(actions);

      // painting with finger / mouse
      const pos = (e) => { const r = paper.getBoundingClientRect(); return { x: (e.clientX - r.left) * SIZE / r.width, y: (e.clientY - r.top) * SIZE / r.height }; };
      let drawing = false, last = null;
      const stroke = (a, b) => {
        ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
        ctx.lineWidth = tool === 'eraser' ? size * 1.6 : size;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      };
      paper.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const p = pos(e);
        if (tool === 'fill') { snapshot(); floodFill(ctx, Math.floor(p.x), Math.floor(p.y), color); return; }
        snapshot(); drawing = true; last = p; stroke(p, { x: p.x + 0.01, y: p.y });
        try { paper.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });
      paper.addEventListener('pointermove', (e) => { if (!drawing) return; e.preventDefault(); const p = pos(e); stroke(last, p); last = p; });
      const end = () => { drawing = false; last = null; };
      paper.addEventListener('pointerup', end); paper.addEventListener('pointercancel', end); paper.addEventListener('pointerleave', end);

      // ── GALLERY ────────────────────────────────────────────
      const gal = el('div');
      const openView = (src, title, savedId) => {
        const v = el('div', 'view');
        const img = el('img'); img.src = src; img.alt = title;
        const row = el('div', 'row');
        const back = el('button', '', 'BACK'); back.onclick = () => v.remove();
        const dl = el('button', '', 'SAVE TO PHONE'); dl.style.background = '#2e9e5b';
        dl.onclick = () => { const a = document.createElement('a'); a.href = src; a.download = title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); };
        row.appendChild(back); row.appendChild(dl);
        if (savedId) {
          // Two taps instead of window.confirm(): in fullscreen on a phone the browser's
          // confirm box can open hidden behind the game and freeze the whole page.
          const del = el('button', '', 'DELETE'); del.style.background = '#c9184a';
          let armed = false, disarm = null;
          del.onclick = () => {
            if (!armed) {
              armed = true; del.textContent = 'SURE? TAP AGAIN';
              disarm = setTimeout(() => { armed = false; del.textContent = 'DELETE'; }, 4000);
              return;
            }
            clearTimeout(disarm);
            try { storeSaved(loadSaved().filter((d) => d.id !== savedId)); } catch (e) { /* ignore */ }
            v.remove(); renderGallery();
          };
          row.appendChild(del);
        }
        v.appendChild(img); v.appendChild(el('div', 'cap', title)); v.appendChild(row);
        root.appendChild(v);
      };
      const card = (src, title, savedId) => {
        const c = el('div', 'card'); const img = el('img'); img.src = src; img.alt = title; img.loading = 'lazy';
        c.appendChild(img); c.appendChild(el('div', '', title)); c.onclick = () => openView(src, title, savedId);
        return c;
      };
      const renderGallery = () => {
        gal.innerHTML = '';
        const saved = loadSaved();
        gal.appendChild(el('h3', '', 'MY NEW DRAWINGS'));
        if (!saved.length) gal.appendChild(el('div', 'empty', 'Nothing yet. Draw something and tap SAVE TO GALLERY!'));
        else { const g = el('div', 'grid'); saved.forEach((d) => g.appendChild(card(d.data, d.title, d.id))); gal.appendChild(g); }
        gal.appendChild(el('h3', '', 'MY ARTWORKS'));
        const g2 = el('div', 'grid'); (opts.gallery || []).forEach((a) => g2.appendChild(card(a.src, a.title))); gal.appendChild(g2);
      };

      const show = (which) => {
        body.innerHTML = '';
        tabDraw.classList.toggle('on', which === 'draw'); tabGal.classList.toggle('on', which === 'gallery');
        if (which === 'draw') body.appendChild(draw); else { renderGallery(); body.appendChild(gal); }
        body.style.touchAction = which === 'draw' ? 'pan-y' : 'pan-y';
      };
      tabDraw.onclick = () => show('draw');
      tabGal.onclick = () => show('gallery');
      done.onclick = () => { root.remove(); if (opts.onClose) opts.onClose(); };
      show(opts.start || 'draw');
    },
  };

  // Paint-bucket fill (scanline flood fill with a small tolerance so anti-aliased edges fill nicely).
  function floodFill(ctx, x0, y0, hex) {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    if (x0 < 0 || y0 < 0 || x0 >= W || y0 >= H) return;
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    const n = parseInt(hex.slice(1), 16), fr = (n >> 16) & 255, fg = (n >> 8) & 255, fb = n & 255;
    const i0 = (y0 * W + x0) * 4, tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2];
    if (Math.abs(tr - fr) + Math.abs(tg - fg) + Math.abs(tb - fb) < 6) return;
    const TOL = 48;
    const match = (i) => Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) <= TOL;
    const seen = new Uint8Array(W * H);
    const stack = [x0, y0];
    while (stack.length) {
      const y = stack.pop(); let x = stack.pop();
      let i = y * W + x;
      while (x >= 0 && !seen[i] && match(i * 4)) { x--; i--; }
      x++; i++;
      let up = false, down = false;
      while (x < W && !seen[i] && match(i * 4)) {
        seen[i] = 1; const k = i * 4; d[k] = fr; d[k + 1] = fg; d[k + 2] = fb; d[k + 3] = 255;
        if (y > 0) { const u = i - W; if (!seen[u] && match(u * 4)) { if (!up) { stack.push(x, y - 1); up = true; } } else up = false; }
        if (y < H - 1) { const w = i + W; if (!seen[w] && match(w * 4)) { if (!down) { stack.push(x, y + 1); down = true; } } else down = false; }
        x++; i++;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
})(RV);
