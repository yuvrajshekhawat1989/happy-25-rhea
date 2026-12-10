// Full-screen book reader that shows a real PDF page by page (uses PDF.js, loaded only when first needed).
// RV.pdfReader.open({ file, title, author, thoughts: { pageNo: 'Rhea\'s thought' }, saveKey, onClose })
(function (RV) {
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  let libPromise = null;
  const docs = {};

  function loadLib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (!libPromise) {
      libPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = PDFJS; s.crossOrigin = 'anonymous';
        s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER; resolve(window.pdfjsLib); };
        s.onerror = () => { libPromise = null; reject(new Error('Could not load the PDF viewer (are you online?)')); };
        document.head.appendChild(s);
      });
    }
    return libPromise;
  }

  const css = `
  #rv-reader{position:fixed;top:0;left:0;right:0;bottom:0;z-index:20;background:#1a1423;display:flex;flex-direction:column;color:#fff6e9;font-family:'VT323',monospace;touch-action:auto;user-select:none}
  #rv-reader .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:3px solid #fff6e9;background:#2b2140}
  #rv-reader .ttl{font-family:'Press Start 2P',monospace;font-size:11px;color:#ffd166;flex:1;line-height:1.5}
  #rv-reader .ttl small{display:block;font-family:'VT323',monospace;font-size:18px;color:#b9a3ff}
  #rv-reader .x{font-family:'Press Start 2P',monospace;font-size:14px;color:#ff7aa2;background:none;border:0;padding:8px;cursor:pointer}
  #rv-reader .pg{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y pinch-zoom;display:flex;justify-content:center;align-items:flex-start;padding:14px 8px;background:#3d2c5e}
  #rv-reader canvas{background:#fff;box-shadow:0 0 0 3px #1a1423,6px 6px 0 #00000055;max-width:100%;height:auto}
  #rv-reader .msg{font-size:24px;padding:40px 20px;text-align:center}
  #rv-reader .th{min-height:0;padding:0 14px;font-size:22px;text-align:center;color:#ffd166}
  #rv-reader .th:not(:empty){padding:8px 14px;border-top:2px dashed #6b5b7b}
  #rv-reader .ft{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-top:3px solid #fff6e9;background:#2b2140}
  #rv-reader .ft button{font-family:'Press Start 2P',monospace;font-size:10px;color:#fff6e9;background:#e2557a;border:3px solid #fff6e9;padding:12px 14px;cursor:pointer}
  #rv-reader .ft button:disabled{opacity:.35}
  #rv-reader .num{font-size:22px}`;

  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }

  RV.pdfReader = {
    open(opts) {
      if (document.getElementById('rv-reader')) return;
      if (!document.getElementById('rv-reader-css')) { const st = el('style'); st.id = 'rv-reader-css'; st.textContent = css; document.head.appendChild(st); }
      const root = el('div'); root.id = 'rv-reader';
      const hd = el('div', 'hd');
      hd.appendChild(el('div', 'ttl', `${opts.title}<small>${opts.author || ''}</small>`));
      const x = el('button', 'x', 'X'); hd.appendChild(x);
      const pg = el('div', 'pg'); pg.appendChild(el('div', 'msg', 'Opening the book...'));
      const th = el('div', 'th');
      const ft = el('div', 'ft');
      const prev = el('button', '', '&lt; PREV'), next = el('button', '', 'NEXT &gt;'), num = el('div', 'num', '');
      ft.appendChild(prev); ft.appendChild(num); ft.appendChild(next);
      root.appendChild(hd); root.appendChild(pg); root.appendChild(th); root.appendChild(ft);
      // In full-screen mode only the game's own box is visible, so the reader has to live inside it.
      const host = document.fullscreenElement || document.webkitFullscreenElement || document.getElementById('game') || document.body;
      host.appendChild(root);
      // The game also listens for taps on the whole window. Keep the reader's taps to itself, or a tap on
      // NEXT would also press whatever game button sits underneath it (like GO HOME).
      ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointermove', 'pointerup', 'wheel']
        .forEach((ev) => root.addEventListener(ev, (e) => e.stopPropagation()));

      let doc = null, page = Math.max(1, (opts.saveKey && RV.save.get(opts.saveKey)) || 1), busy = false, closed = false;
      const canvas = document.createElement('canvas');

      const close = () => {
        if (closed) return; closed = true;
        window.removeEventListener('keydown', onKey);
        root.remove();
        if (opts.onClose) opts.onClose();
      };
      const render = async () => {
        if (!doc || busy) return;
        busy = true;
        page = Math.min(Math.max(1, page), doc.numPages);
        if (opts.saveKey) RV.save.set(opts.saveKey, page);
        num.textContent = `page ${page} / ${doc.numPages}`;
        prev.disabled = page <= 1; next.disabled = page >= doc.numPages;
        const t = opts.thoughts && opts.thoughts[page];
        th.textContent = t ? `${RV.NAME}: "${t}"` : '';
        try {
          const p = await doc.getPage(page);
          const base = p.getViewport({ scale: 1 });
          const cssW = Math.min(pg.clientWidth - 16, 760);
          const dpr = Math.min(window.devicePixelRatio || 1, 3);
          const vp = p.getViewport({ scale: (cssW / base.width) * dpr });
          canvas.width = vp.width; canvas.height = vp.height;
          canvas.style.width = cssW + 'px';
          await p.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
          if (!canvas.parentNode) { pg.innerHTML = ''; pg.appendChild(canvas); }
          pg.scrollTop = 0;
        } catch (e) { pg.innerHTML = ''; pg.appendChild(el('div', 'msg', 'This page would not open.')); }
        busy = false;
      };
      const go = (d) => { if (!doc) return; const n = page + d; if (n < 1 || n > doc.numPages) return; page = n; RV.audio.sfx('whoosh'); render(); };
      const onKey = (e) => {
        if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') close();
        e.stopPropagation();
      };
      x.onclick = close; prev.onclick = () => go(-1); next.onclick = () => go(1);
      window.addEventListener('keydown', onKey);

      loadLib()
        .then((lib) => docs[opts.file] || (docs[opts.file] = lib.getDocument(opts.file).promise))
        .then((d) => { if (closed) return; doc = d; render(); })
        .catch((e) => { pg.innerHTML = ''; pg.appendChild(el('div', 'msg', e.message || 'Could not open the book.')); delete docs[opts.file]; });
    },
  };
})(RV);
