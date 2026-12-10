// ─────────────────────────────────────────────────────────────────────────────
// CHARACTER REGISTRY
//
// Every character is a placeholder drawn in code from its `look`.
// To swap in your own art, set `sheet` and/or `portraits` to PNG paths:
//
//   sheet:     'assets/characters/rhea.png'
//              5 frames of 16x24 px side by side (80x24 total):
//              [idle, walk1, walk2, walk3, walk4], facing right/front.
//   portraits: 'assets/characters/rhea_portraits.png'
//              5 frames of 48x48 px side by side (240x48 total):
//              [neutral, happy, sad, shocked, determined]
//
// Entries with `base` inherit the base's look (and name) and only override parts.
// Rhea's outfit variants (rhea_cbe, rhea_blr, ...) each take their own `sheet`.
// Dialogue portraits for Rhea always come from `rhea` unless a variant sets its own.
// ─────────────────────────────────────────────────────────────────────────────
(function (RV) {
  RV.CHARS = {
    // Rhea: fair, long hair with bangs, white SLEEPING BEAUTY tee under a black jacket (her look all game)
    rhea:         { name: '{NAME}', sheet: null, portraits: null,
                    look: { skin: '#efc9a8', hair: '#2a1a17', style: 'bangs', top: '#f4f4f4', bottom: '#34446e', shoes: '#4a3040', extra: 'jacket' } },
    rhea_cbe:     { base: 'rhea', sheet: null, look: { extra: 'jacket' } },
    rhea_grad:    { base: 'rhea', sheet: null, look: { top: '#2b2140', bottom: '#2b2140', extra: 'gown' } },
    rhea_blr:     { base: 'rhea', sheet: null, look: { extra: 'jacket' } },
    rhea_park:    { base: 'rhea', sheet: null, ownPortrait: true, look: { top: '#1f5e3a', bottom: '#141414', extra: 'kurta' } },   // Cubbon: dark green kurta, black pyjama
    rhea_office:  { base: 'rhea', sheet: null, look: { extra: 'jacket' } },
    rhea_arp:     { base: 'rhea', sheet: null, look: { extra: 'jacket' } },
    rhea_teacher: { base: 'rhea', sheet: null, look: { extra: 'jacket' } },
    rhea_young:   { base: 'rhea', name: 'Little {NAME}', sheet: null, portraits: null, ownPortrait: true,
                    look: { top: '#ffd166', bottom: '#7a4fb0', style: 'ponytail' } },

    shadow:  { name: 'Abita', sheet: null, portraits: null,
               look: { skin: '#d9a07a', hair: '#14101c', style: 'shoulder', face: 'long', top: '#5a5470', bottom: '#2b2140', shoes: '#14101c' } },
    prof:    { name: 'Professor', sheet: null, portraits: null,
               look: { skin: '#b07a55', hair: '#4a3a33', style: 'bun', top: '#8e44ad', bottom: '#8e44ad', shoes: '#4a3040', extra: 'saree' } },
    dad:     { name: 'Dad', sheet: null, portraits: null,
               look: { skin: '#b98060', hair: '#3a3a3a', style: 'short', top: '#6c8ebf', bottom: '#3a3550', shoes: '#222', extra: 'mustache' } },
    grandma: { name: 'Grandma', sheet: null, portraits: null,
               look: { skin: '#e3bc96', hair: '#4d4a4c', style: 'bun', top: '#8fa3b8', bottom: '#4a4a5a', shoes: '#4a3040', eyes: 'narrow' } },
    grandpa: { name: 'Grandpa', sheet: null, portraits: null,
               look: { skin: '#c48b64', hair: '#2a2320', style: 'bald', top: '#6c8ebf', bottom: '#3a3550', shoes: '#222' } },
    uncle:   { name: 'Uncle', sheet: null, portraits: null,
               look: { skin: '#a86f4c', hair: '#9a9a9a', style: 'bald', top: '#f2f2f2', bottom: '#6b5b4b', shoes: '#222', extra: 'mustache' } },
    friend:  { name: 'Nehal', sheet: null, portraits: null,
               look: { skin: '#f2d2b6', hair: '#2a1a17', style: 'long', top: '#5fd068', bottom: '#34446e', shoes: '#222', extra: 'glasses', face: 'square', noBlush: true } },
    hr:      { name: 'HR', sheet: null, portraits: null,
               look: { skin: '#d8a47f', hair: '#4a2c2a', style: 'bob', top: '#00a6a6', bottom: '#2b2140', shoes: '#222', extra: 'lanyard' } },
    manager: { name: 'Radha', sheet: null, portraits: null,
               look: { skin: '#c68863', hair: '#1a1214', style: 'wild', top: '#c0392b', bottom: '#2b2140', shoes: '#111' } },
    coworker: { name: 'Coworker', sheet: null, portraits: null,
               look: { skin: '#b98060', hair: '#3a2418', style: 'short', top: '#8b8b9e', bottom: '#3a3550', shoes: '#222', extra: 'lanyard' } },
    jogger:  { name: 'Jogger', sheet: null, portraits: null,
               look: { skin: '#a86f4c', hair: '#111111', style: 'short', top: '#ff4d4d', bottom: '#222222', shoes: '#fff', extra: 'headband' } },
    // school uniforms: everyone in white except kid5 (front row, middle) in an orange shirt
    kid1:    { name: 'Kid', sheet: null, portraits: null, look: { skin: '#e0b08a', hair: '#1e1414', style: 'short', top: '#f4f4f4', bottom: '#2b3a67', shoes: '#333' } },
    kid2:    { name: 'Kid', sheet: null, portraits: null, look: { skin: '#c68863', hair: '#2a1a17', style: 'ponytail', top: '#f4f4f4', bottom: '#2b3a67', shoes: '#333' } },
    kid3:    { name: 'Kid', sheet: null, portraits: null, look: { skin: '#d9a07a', hair: '#3b2a20', style: 'spiky', top: '#f4f4f4', bottom: '#2b3a67', shoes: '#333' } },
    kid4:    { name: 'Kid', sheet: null, portraits: null, look: { skin: '#b98060', hair: '#14101c', style: 'bob', top: '#f4f4f4', bottom: '#2b3a67', shoes: '#333' } },
    kid5:    { name: '', sheet: null, portraits: null, look: { skin: '#e0b08a', hair: '#1e1414', style: 'short', top: '#ff8c1a', bottom: '#2b3a67', shoes: '#333' } },
    kid6:    { name: 'Kid', sheet: null, portraits: null, look: { skin: '#a86f4c', hair: '#111111', style: 'short', top: '#f4f4f4', bottom: '#2b3a67', shoes: '#333' } },
    panam:   { name: 'Panam', sheet: null, portraits: null,   // 7 years old, North-eastern
               look: { skin: '#e8c4a0', hair: '#141014', style: 'short', top: '#e63946', bottom: '#2b3a67', shoes: '#333', eyes: 'narrow' } },
  };

  RV.MOODS = ['neutral', 'happy', 'sad', 'shocked', 'determined'];
  const INK = RV.INK;

  function resolve(key) {
    const d = RV.CHARS[key];
    if (!d) return null;
    if (!d.base) return { name: d.name, look: Object.assign({ shoes: '#333' }, d.look) };
    const b = resolve(d.base);
    return { name: d.name || b.name, look: Object.assign({}, b.look, { extra: undefined }, d.look) };
  }

  // ── 16x24 walking sprite ─────────────────────────────────────────────────
  function drawChar(p, L, f) {
    const yb = (f === 2 || f === 4) ? -1 : 0;           // body bob
    const lenL = f === 3 ? 4 : 5, lenR = f === 1 ? 4 : 5; // raised leg is shorter
    const sw = f === 1 ? 1 : f === 3 ? -1 : 0;            // arm swing
    const skirt = L.extra === 'saree' || L.extra === 'gown';

    // hair behind the head
    if (L.style === 'long' || L.style === 'wild' || L.style === 'bangs') p.r(3, 4 + yb, 10, 11, L.hair);
    if (L.style === 'shoulder') p.r(3, 4 + yb, 10, 8, L.hair);
    if (L.style === 'wild') { p.r(2, 5 + yb, 1, 8, L.hair); p.r(13, 5 + yb, 1, 8, L.hair); p.px(1, 7 + yb, L.hair); p.px(14, 9 + yb, L.hair); }
    if (L.style === 'ponytail') { p.r(12, 4 + yb, 2, 3, L.hair); p.r(13, 6 + yb, 2, 7, L.hair); }

    // legs / skirt
    if (skirt) {
      p.r(4, 17 + yb, 8, 7 - yb, L.bottom);
      p.r(3, 21, 10, 2, L.bottom);
      p.r(f === 1 ? 4 : 5, 23, 2, 1, L.shoes); p.r(f === 3 ? 10 : 9, 23, 2, 1, L.shoes);
    } else {
      p.r(5, 19, 3, lenL, L.bottom); p.r(5, 19 + lenL - 1, 3, 1, L.shoes);
      p.r(8, 19, 3, lenR, L.bottom); p.r(8, 19 + lenR - 1, 3, 1, L.shoes);
    }

    // torso + arms
    p.r(4, 12 + yb, 8, 7, L.top);
    p.r(3, 13 + yb + sw, 1, 5, L.top); p.px(3, 18 + yb + sw, L.skin);
    p.r(12, 13 + yb - sw, 1, 5, L.top); p.px(12, 18 + yb - sw, L.skin);

    // head
    p.r(4, 3 + yb, 8, 9, L.skin);
    p.r(3, 4 + yb, 10, 7, L.skin);

    // hair front
    const H = L.hair;
    switch (L.style) {
      case 'wild':
        p.px(3, 1 + yb, L.hair); p.px(6, 0 + yb, L.hair); p.px(9, 1 + yb, L.hair); p.px(12, 0 + yb, L.hair); p.r(4, 1 + yb, 8, 1, L.hair);
        // falls through to long
      case 'long':
        p.r(4, 2 + yb, 8, 2, H); p.r(3, 3 + yb, 10, 2, H); p.r(4, 5 + yb, 3, 1, H);
        p.r(3, 5 + yb, 1, 9, H); p.r(12, 5 + yb, 1, 9, H); break;
      case 'bangs': // long hair with a straight fringe across the forehead
        p.r(4, 2 + yb, 8, 2, H); p.r(3, 3 + yb, 10, 3, H); p.px(5, 6 + yb, H); p.px(8, 6 + yb, H); p.px(10, 6 + yb, H);
        p.r(3, 6 + yb, 1, 8, H); p.r(12, 6 + yb, 1, 8, H); break;
      case 'shoulder':
        p.r(4, 2 + yb, 8, 2, H); p.r(3, 3 + yb, 10, 2, H); p.r(4, 5 + yb, 3, 1, H);
        p.r(3, 5 + yb, 1, 7, H); p.r(12, 5 + yb, 1, 7, H); break;
      case 'ponytail':
        p.r(4, 2 + yb, 8, 2, H); p.r(3, 3 + yb, 10, 2, H); p.r(3, 5 + yb, 1, 3, H); p.r(12, 5 + yb, 1, 3, H); break;
      case 'bob':
        p.r(4, 2 + yb, 8, 2, H); p.r(3, 3 + yb, 10, 3, H); p.r(3, 6 + yb, 1, 5, H); p.r(12, 6 + yb, 1, 5, H); break;
      case 'bun':
        p.r(6, 1 + yb, 4, 2, H); p.r(4, 2 + yb, 8, 2, H); p.r(3, 3 + yb, 10, 2, H); p.r(3, 5 + yb, 1, 2, H); p.r(12, 5 + yb, 1, 2, H); break;
      case 'spiky':
        p.px(4, 1 + yb, H); p.px(7, 1 + yb, H); p.px(10, 1 + yb, H);
        p.r(4, 2 + yb, 8, 2, H); p.r(3, 3 + yb, 10, 2, H); p.r(3, 5 + yb, 1, 2, H); p.r(12, 5 + yb, 1, 2, H); break;
      case 'bald':
        p.r(3, 5 + yb, 1, 3, H); p.r(12, 5 + yb, 1, 3, H); p.px(6, 4 + yb, '#ffffff55'); break;
      default: // short
        p.r(4, 2 + yb, 8, 2, H); p.r(3, 3 + yb, 10, 2, H); p.r(3, 5 + yb, 1, 2, H); p.r(12, 5 + yb, 1, 2, H);
    }

    // face
    if (L.eyes === 'narrow') { p.r(5, 8 + yb, 2, 1, INK); p.r(9, 8 + yb, 2, 1, INK); }
    else { p.r(5, 7 + yb, 1, 2, INK); p.r(10, 7 + yb, 1, 2, INK); }
    if (!L.noBlush) { p.px(4, 9 + yb, '#e88a8a'); p.px(11, 9 + yb, '#e88a8a'); }
    p.r(7, 10 + yb, 2, 1, RV.shade(L.skin, 0.6));

    if (L.bindi) p.r(7, 6 + yb, 2, 1, '#d62828');   // bindi
    // extras
    switch (L.extra) {
      case 'glasses': p.r(4, 6 + yb, 3, 1, '#222'); p.r(9, 6 + yb, 3, 1, '#222'); p.r(7, 7 + yb, 2, 1, '#222'); break;
      case 'shades': p.r(4, 7 + yb, 8, 2, '#111'); p.px(5, 7 + yb, '#666'); p.px(9, 7 + yb, '#666'); break;
      case 'mustache': p.r(6, 9 + yb, 4, 1, RV.shade(L.hair, 0.8)); break;
      case 'bag': p.line(4, 12 + yb, 10, 17 + yb, '#6b4226'); p.r(10, 16 + yb, 3, 3, '#8b5a2b'); break;
      case 'lanyard': p.line(5, 12 + yb, 7, 15 + yb, '#e2557a'); p.line(10, 12 + yb, 8, 15 + yb, '#e2557a'); p.r(7, 16 + yb, 2, 2, '#ffffff'); break;
      case 'shawl': p.r(3, 12 + yb, 10, 3, '#f2c14e'); p.px(4, 13 + yb, '#b23a48'); p.px(7, 13 + yb, '#b23a48'); p.px(10, 13 + yb, '#b23a48'); break;
      case 'saree': p.line(4, 12 + yb, 11, 19 + yb, RV.shade(L.top, 0.75)); p.r(11, 12 + yb, 2, 6, RV.shade(L.top, 0.75)); break;
      case 'tie': p.r(7, 12 + yb, 2, 5, '#c0392b'); break;
      case 'gown': p.r(3, 1 + yb, 10, 2, '#111'); p.r(5, 0 + yb, 6, 1, '#111'); p.r(12, 3 + yb, 1, 3, '#ffd166'); p.r(6, 12 + yb, 4, 2, '#ffd166'); break;
      case 'headband': p.r(3, 4 + yb, 10, 1, '#ffffff'); break;
      case 'jacket': { // open black jacket over a white tee with a little printed line of text
        const J = '#17151c';
        p.r(4, 12 + yb, 2, 7, J); p.r(10, 12 + yb, 2, 7, J);
        p.r(3, 13 + yb + sw, 1, 5, J); p.r(12, 13 + yb - sw, 1, 5, J);
        p.r(6, 14 + yb, 4, 1, '#e2557a'); p.r(6, 16 + yb, 3, 1, '#e2557a'); break;
      }
      case 'kurta': // knee-length kurta over the pyjama, with a little neckline slit
        p.r(4, 12 + yb, 8, 10, L.top); p.r(3, 18 + yb, 10, 4, L.top); p.r(7, 12 + yb, 2, 2, RV.shade(L.top, 0.7));
        p.px(3, 21 + yb, RV.shade(L.top, 0.8)); p.px(12, 21 + yb, RV.shade(L.top, 0.8)); break;
      default: break;
    }
    p.outline(INK);
  }

  // ── 48x48 dialogue portrait ──────────────────────────────────────────────
  function drawPortrait(p, L, mood) {
    const skin = L.skin, H = L.hair, sh = RV.shade(skin, 0.82);
    if (L.style === 'long' || L.style === 'bangs') p.r(9, 12, 30, 32, H);
    if (L.style === 'wild') { p.ellipse(24, 24, 19, 21, H); p.r(4, 18, 4, 20, H); p.r(40, 16, 4, 22, H); }
    if (L.style === 'bob') p.r(9, 12, 30, 20, H);
    if (L.style === 'shoulder') p.r(9, 12, 30, 26, H);   // hair down to the shoulders
    if (L.style === 'ponytail') p.ellipse(40, 22, 4, 10, H);

    if (L.extra === 'jacket') {                  // black jacket open over the white SLEEPING BEAUTY tee
      p.ellipse(24, 49, 20, 9, '#17151c');
      p.r(16, 40, 16, 8, L.top);
      p.r(18, 42, 12, 1, '#e2557a'); p.r(19, 44, 10, 1, '#e2557a');      // the printed words, too small to spell out at 48px
      p.line(16, 40, 14, 47, '#2e2a36'); p.line(31, 40, 33, 47, '#2e2a36');
    } else p.ellipse(24, 49, 20, 9, L.top);     // shoulders
    p.r(20, 33, 8, 7, sh);                       // neck
    if (L.face === 'square') { p.r(13, 8, 22, 28, skin); p.r(12, 10, 24, 24, skin); } // square head
    else if (L.face === 'long') p.ellipse(24, 23, 10, 16, skin);  // long, narrow face
    else p.ellipse(24, 22, 12, 14, skin);        // head
    p.r(11, 21, 2, 5, skin); p.r(35, 21, 2, 5, skin); // ears

    switch (L.style) {
      case 'wild':
        [[12, 5], [18, 2], [24, 1], [30, 2], [36, 5], [8, 10], [40, 10]].forEach(([x, y]) => p.r(x - 2, y, 4, 6, H));
        // falls through
      case 'long': case 'bob': case 'ponytail': case 'shoulder': case 'bangs':
        p.ellipse(24, 12, 13, 7, H); p.r(11, 12, 4, 11, H); p.r(33, 12, 4, 11, H); p.r(15, 14, 9, 4, H); p.r(24, 14, 6, 2, H);
        if (L.style === 'long' || L.style === 'wild' || L.style === 'bangs') { p.r(9, 16, 4, 28, H); p.r(35, 16, 4, 28, H); }
        if (L.style === 'bangs') { p.r(12, 11, 24, 7, H); for (let x = 13; x < 36; x += 4) p.r(x, 18, 2, 1, H); }   // straight fringe
        if (L.style === 'bob') { p.r(9, 16, 4, 16, H); p.r(35, 16, 4, 16, H); }
        if (L.style === 'shoulder') { p.r(9, 16, 4, 22, H); p.r(35, 16, 4, 22, H); }
        break;
      case 'bun':
        p.circle(24, 5, 5, H); p.ellipse(24, 12, 13, 6, H); p.r(11, 12, 3, 7, H); p.r(34, 12, 3, 7, H); break;
      case 'spiky':
        p.r(13, 4, 3, 4, H); p.r(19, 2, 3, 5, H); p.r(25, 3, 3, 4, H); p.r(31, 5, 3, 4, H);
        p.ellipse(24, 12, 13, 6, H); p.r(11, 12, 3, 7, H); p.r(34, 12, 3, 7, H); break;
      case 'bald':
        p.r(11, 18, 3, 6, H); p.r(34, 18, 3, 6, H); p.r(19, 10, 4, 2, '#ffffff44'); break;
      default:
        p.ellipse(24, 12, 13, 6, H); p.r(11, 12, 3, 7, H); p.r(34, 12, 3, 7, H);
    }

    const EX = [18, 30], EY = 24;
    const brow = (x, yl, yr) => { p.line(x - 2, yl, x + 2, yr, RV.shade(H, 0.9)); p.line(x - 2, yl + 1, x + 2, yr + 1, RV.shade(H, 0.9)); };
    EX.forEach((ex, i) => {
      const left = i === 0;
      // narrower, gently upturned eyes (look: { eyes: 'narrow' })
      if (L.eyes === 'narrow' && mood !== 'happy') {
        const h = mood === 'shocked' ? 2 : 1;
        p.r(ex - 2, EY, 5, h, INK); p.px(left ? ex - 3 : ex + 3, EY - 1, INK);
        if (mood === 'shocked') brow(ex, EY - 6, EY - 6);
        else if (mood === 'sad') { if (left) brow(ex, EY - 3, EY - 5); else brow(ex, EY - 5, EY - 3); }
        else if (mood === 'determined') { if (left) brow(ex, EY - 5, EY - 3); else brow(ex, EY - 3, EY - 5); }
        else brow(ex, EY - 4, EY - 4);
        return;
      }
      switch (mood) {
        case 'happy':
          p.px(ex - 2, EY, INK); p.r(ex - 1, EY - 1, 3, 1, INK); p.px(ex + 2, EY, INK);
          brow(ex, EY - 5, EY - 5); break;
        case 'sad':
          p.r(ex - 2, EY - 1, 4, 3, '#fff'); p.r(ex - 1, EY, 2, 2, INK);
          if (left) brow(ex, EY - 3, EY - 5); else brow(ex, EY - 5, EY - 3);
          if (!left) p.r(ex + 1, EY + 3, 1, 2, '#7cc6ff'); break;
        case 'shocked':
          p.r(ex - 2, EY - 2, 5, 5, '#fff'); p.r(ex - 1, EY - 1, 2, 2, INK);
          brow(ex, EY - 7, EY - 7); break;
        case 'determined':
          p.r(ex - 2, EY, 4, 2, '#fff'); p.r(ex - 1, EY, 2, 2, INK);
          if (left) brow(ex, EY - 5, EY - 3); else brow(ex, EY - 3, EY - 5); break;
        default:
          p.r(ex - 2, EY - 1, 4, 3, '#fff'); p.r(ex - 1, EY - 1, 2, 3, INK); p.px(ex, EY - 1, '#fff');
          brow(ex, EY - 5, EY - 5);
      }
    });
    p.px(24, 28, sh); p.px(23, 29, sh);
    const lip = RV.shade(skin, 0.55);
    switch (mood) {
      case 'happy': p.r(20, 31, 8, 1, lip); p.r(21, 32, 6, 2, '#5a1f2a'); p.r(22, 33, 4, 1, '#ff9aa2'); break;
      case 'sad': p.r(22, 33, 4, 1, lip); p.px(21, 34, lip); p.px(26, 34, lip); break;
      case 'shocked': p.r(22, 31, 4, 4, '#5a1f2a'); break;
      case 'determined': p.r(20, 32, 8, 1, lip); break;
      default: p.r(22, 32, 4, 1, lip);
    }
    if ((mood === 'happy' || mood === 'shocked') && !L.noBlush) { p.r(13, 28, 3, 1, '#f08a8a'); p.r(32, 28, 3, 1, '#f08a8a'); }

    if (L.bindi) p.r(23, 19, 2, 2, '#d62828');  // bindi, between the brows
    switch (L.extra) {
      case 'glasses':
        EX.forEach((ex) => { p.r(ex - 4, EY - 3, 8, 1, '#222'); p.r(ex - 4, EY + 3, 8, 1, '#222'); p.r(ex - 4, EY - 3, 1, 7, '#222'); p.r(ex + 3, EY - 3, 1, 7, '#222'); });
        p.r(22, EY - 1, 4, 1, '#222'); break;
      case 'shades': p.r(13, EY - 3, 22, 5, '#111'); p.r(15, EY - 2, 3, 1, '#666'); p.r(27, EY - 2, 3, 1, '#666'); break;
      case 'mustache': p.r(19, 30, 10, 2, RV.shade(H, 0.8)); break;
      case 'tie': p.r(18, 40, 12, 2, '#fff'); p.r(22, 41, 4, 7, '#c0392b'); break;
      case 'lanyard': p.line(17, 41, 22, 47, '#e2557a'); p.line(31, 41, 26, 47, '#e2557a'); break;
      case 'saree': p.r(28, 40, 12, 8, RV.shade(L.top, 0.75)); break;
      case 'shawl': p.r(6, 41, 36, 4, '#f2c14e'); for (let x = 8; x < 40; x += 4) p.px(x, 42, '#b23a48'); break;
      case 'gown': p.r(10, 4, 28, 3, '#111'); p.r(16, 7, 16, 3, '#111'); p.r(36, 6, 1, 8, '#ffd166'); break;
      case 'headband': p.r(12, 14, 24, 2, '#fff'); break;
      case 'kurta': p.r(22, 40, 4, 6, RV.shade(L.top, 0.7)); p.r(21, 40, 6, 1, RV.shade(L.top, 0.6)); break;
      case 'bag': p.line(14, 40, 20, 47, '#6b4226'); break;
      default: break;
    }
    p.outline(INK);
  }

  RV.chars = {
    // Queue PNG loads for any characters that have custom art set.
    preload(scene) {
      Object.entries(RV.CHARS).forEach(([key, d]) => {
        if (d.sheet) scene.load.spritesheet('ext_' + key, d.sheet, { frameWidth: 16, frameHeight: 24 });
        if (d.portraits) scene.load.spritesheet('extp_' + key, d.portraits, { frameWidth: 48, frameHeight: 48 });
      });
    },
    // Build placeholder textures + walk animations for every character.
    build(scene) {
      Object.keys(RV.CHARS).forEach((key) => {
        const r = resolve(key);
        const tex = this.tex(scene, key);
        if (tex === 'ch_' + key) RV.art.sheet(scene, tex, 16, 24, 5, (p, i) => drawChar(p, r.look, i));
        const ptex = 'pt_' + key;
        if (!scene.textures.exists('extp_' + key)) RV.art.sheet(scene, ptex, 48, 48, 5, (p, i) => drawPortrait(p, r.look, RV.MOODS[i]));
        if (!scene.anims.exists(tex + '_walk')) {
          const total = scene.textures.get(tex).frameTotal - 1; // minus __BASE
          const frames = [];
          for (let i = 1; i < Math.min(5, total); i++) frames.push({ key: tex, frame: i });
          if (!frames.length) frames.push({ key: tex, frame: 0 });
          scene.anims.create({ key: tex + '_walk', frames, frameRate: 8, repeat: -1 });
        }
      });
    },
    tex(scene, key) { return scene.textures.exists('ext_' + key) ? 'ext_' + key : 'ch_' + key; },
    name(key) { const r = resolve(key); return r ? RV.fmt(r.name) : ''; },
    // Portrait texture for dialogue. Rhea's outfit variants share Rhea's portraits.
    portrait(scene, key) {
      const d = RV.CHARS[key];
      if (!d) return null;
      if (d.base && !d.ownPortrait && !d.portraits) return this.portrait(scene, d.base);
      return scene.textures.exists('extp_' + key) ? 'extp_' + key : 'pt_' + key;
    },
    sprite(scene, x, y, key) {
      const tex = this.tex(scene, key);
      const s = scene.add.sprite(x, y, tex, 0).setScale(RV.PX).setOrigin(0.5, 1);
      s.charKey = key;
      s.walk = (on) => { if (on) s.play(tex + '_walk', true); else { s.stop(); s.setFrame(0); } return s; };
      return s;
    },
  };
})(RV);
