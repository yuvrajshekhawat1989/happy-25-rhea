// Dialogue box with portrait, name tag and typewriter text. Tap to advance.
//
// Lines can be:
//   ['rhea', 'Text', 'happy']          speaker key, text, mood (neutral/happy/sad/shocked/determined)
//   ['', 'Narration text']             no speaker: narrator box, no portrait
// "{NAME}" in text is replaced with her name.
(function (RV) {
  const D = 500; // depth above everything else

  RV.say = (scene, lines) => new Promise((resolve) => {
    if (!lines || !lines.length) { resolve(); return; }
    const W = RV.W, BOX_Y = 462, BOX_H = 168;
    const objs = [];
    const add = (o) => { if (o.setScrollFactor) o.setScrollFactor(0); objs.push(o); return o; }; // stays on screen if the camera scrolls

    const catcher = add(scene.add.zone(0, 0, W, RV.H).setOrigin(0).setInteractive().setDepth(D));
    const dim = add(scene.add.rectangle(0, 0, W, RV.H, 0x1a1423, 0.25).setOrigin(0).setDepth(D));
    const box = add(scene.add.graphics().setDepth(D + 1));
    const portraitBg = add(scene.add.graphics().setDepth(D + 2));
    const portrait = add(scene.add.image(0, 0, '__WHITE').setDepth(D + 3).setVisible(false));
    const nameG = add(scene.add.graphics().setDepth(D + 2));
    const nameT = add(RV.ui.title(scene, 0, 0, '', 8, RV.COL.gold, { depth: D + 3 }));
    const body = add(RV.ui.text(scene, 0, 0, '', 22, RV.COL.paper, { depth: D + 3, lineSpacing: -2 }));
    const arrow = add(scene.add.triangle(W - 30, BOX_Y + BOX_H - 22, 0, 0, 12, 0, 6, 8, RV.hex(RV.COL.gold)).setDepth(D + 3).setOrigin(0));
    scene.tweens.add({ targets: arrow, y: arrow.y + 4, duration: 350, yoyo: true, repeat: -1 });
    dim.alpha = 0;
    scene.tweens.add({ targets: dim, alpha: 1, duration: 150 });

    let idx = -1, full = '', shown = 0, typing = false, timer = null;

    function layout(who, mood) {
      const narrator = !who;
      box.clear();
      RV.ui.panelG(box, 8, BOX_Y, W - 16, BOX_H, narrator ? RV.COL.plum : RV.COL.dark, RV.COL.paper);
      portraitBg.clear(); nameG.clear();
      if (narrator) {
        portrait.setVisible(false); nameT.setText('');
        body.setPosition(24, BOX_Y + 18).setWordWrapWidth(W - 60, true).setColor('#e8dcff');
        return;
      }
      const ptex = RV.chars.portrait(scene, who);
      const moodIdx = Math.max(0, RV.MOODS.indexOf(mood || 'neutral'));
      portraitBg.fillStyle(RV.hex(RV.COL.paper), 1).fillRect(18, BOX_Y + 18, 104, 104);
      portraitBg.fillStyle(RV.hex('#f7d6e0'), 1).fillRect(20, BOX_Y + 20, 100, 100);
      if (ptex) portrait.setTexture(ptex, moodIdx).setScale(2).setPosition(70, BOX_Y + 70).setVisible(true);
      const name = RV.chars.name(who);
      nameT.setText(name.toUpperCase());
      const nw = nameT.width + 20;
      if (name) RV.ui.panelG(nameG, 16, BOX_Y - 22, nw, 26, RV.COL.rose, RV.COL.paper);   // unnamed speakers get no name tag
      nameT.setPosition(26, BOX_Y - 14);
      body.setPosition(134, BOX_Y + 16).setWordWrapWidth(W - 134 - 26, true).setColor(RV.COL.paper);
    }

    function finishTyping() {
      if (timer) { timer.remove(); timer = null; }
      typing = false; shown = full.length; body.setText(full); arrow.setVisible(true);
    }

    function next() {
      idx++;
      if (idx >= lines.length) { close(); return; }
      const l = lines[idx];
      const who = Array.isArray(l) ? l[0] : l.who;
      const text = Array.isArray(l) ? l[1] : l.text;
      const mood = Array.isArray(l) ? l[2] : l.mood;
      layout(who, mood);
      full = RV.fmt(text); shown = 0; typing = true; arrow.setVisible(false); body.setText('');
      timer = scene.time.addEvent({
        delay: 22, loop: true, callback: () => {
          if (!body.scene) { if (timer) timer.remove(); return; } // destroyed (scene left)
          shown += 1;
          body.setText(full.slice(0, shown));
          if (who && shown % 3 === 0) RV.audio.sfx('type');
          if (shown >= full.length) finishTyping();
        },
      });
    }

    function close() {
      if (timer) timer.remove();
      if (scene.input.keyboard) scene.input.keyboard.off('keydown', onKey);
      objs.forEach((o) => o.destroy());
      resolve();
    }

    function advance() { if (typing) finishTyping(); else { RV.audio.sfx('blip'); next(); } }
    const onKey = (e) => { if (e.key === ' ' || e.key === 'Enter') advance(); };
    catcher.on('pointerdown', advance);
    if (scene.input.keyboard) scene.input.keyboard.on('keydown', onKey);
    next();
  });
})(RV);
