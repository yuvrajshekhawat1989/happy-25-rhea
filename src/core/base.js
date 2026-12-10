// Global namespace + small helpers shared by every file.
window.RV = window.RV || {};
(function (RV) {
  // Her name, shown everywhere "{NAME}" appears in text.
  RV.NAME = 'Rhea';

  // Logical screen (portrait 9:16). Art is drawn at 1x and displayed at PX scale.
  RV.W = 360;
  RV.H = 640;
  RV.PX = 2;

  RV.FONT_TITLE = '"Press Start 2P", monospace';
  RV.FONT_BODY = '"VT323", monospace';

  const params = new URLSearchParams(location.search);
  RV.DEBUG = params.get('debug') === '1';
  RV.START_AT = params.has('at') ? parseInt(params.get('at'), 10) : null;

  RV.INK = '#1a1423';
  RV.COL = {
    ink: '#1a1423', paper: '#fff6e9', dark: '#2b2140', plum: '#3d2c5e',
    pink: '#ff7aa2', rose: '#e2557a', gold: '#ffd166', mint: '#7ee0b0',
    sky: '#7cc6ff', lav: '#b9a3ff', red: '#ff4d4d', green: '#5fd068', grey: '#8b8b9e',
  };

  RV.hex = (s) => parseInt(String(s).replace('#', ''), 16);
  RV.rand = (a, b) => a + Math.random() * (b - a);
  RV.randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  RV.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  RV.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  RV.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  RV.lerp = (a, b, t) => a + (b - a) * t;
  RV.fmt = (s) => String(s).replace(/\{NAME\}/g, RV.NAME);
  RV.overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  RV.inRect = (px, py, r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  RV.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  RV.vibrate = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* not supported */ } };

  // Darken/lighten a #rrggbb colour by factor f (0.8 = 20% darker).
  RV.shade = (hex, f) => {
    const n = RV.hex(hex);
    const r = RV.clamp(Math.round(((n >> 16) & 255) * f), 0, 255);
    const g = RV.clamp(Math.round(((n >> 8) & 255) * f), 0, 255);
    const b = RV.clamp(Math.round((n & 255) * f), 0, 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  // Scene registry: each scene file calls RV.register(Class).
  RV.scenes = [];
  RV.register = (cls) => { RV.scenes.push(cls); return cls; };
})(window.RV);
