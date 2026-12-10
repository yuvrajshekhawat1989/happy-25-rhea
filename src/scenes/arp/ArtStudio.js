// Arunachal: Rhea's art corner at home. A square canvas to draw anything (MS-Paint style) and her gallery.
// Not a minigame: she draws as long as she likes, then continues.
(function () {
  // Her real artworks (square images in assets/gallery). Rename titles here if you like.
  const GALLERY = [
    { src: 'assets/gallery/ag-0.jpg', title: 'Ladybug Love' },
    { src: 'assets/gallery/ag-2.jpg', title: 'Green Braid' },
    { src: 'assets/gallery/ag-3.jpg', title: 'Off-Duty' },
    { src: 'assets/gallery/ag-4.jpg', title: 'Midnight Blue' },
    { src: 'assets/gallery/ag-5.jpg', title: 'Turtleneck' },
  ];

  RV.register(class ArtStudio extends RV.Story {
    constructor() { super('ArtStudio'); this.hangout = true; }

    build() {
      RV.audio.music('arp');
      RV.art.make(this, 'bg_artroom', 180, 320, (p) => {
        p.r(0, 0, 180, 210, '#f3e3c8'); p.dither(0, 0, 180, 210, '#ecd9ba', 0);
        p.r(0, 204, 180, 6, '#b07a3a');
        // window: morning sky
        p.r(14, 30, 60, 62, '#fff6e9'); p.grad(18, 34, 52, 54, ['#bfe6ff', '#ffe0b8']); p.r(43, 34, 2, 54, '#fff6e9');
        // her artworks pinned on the wall (little coloured frames)
        [[96, 26, '#ff7aa2'], [126, 30, '#7cc6ff'], [152, 24, '#b9a3ff'], [104, 62, '#ffd166'], [136, 66, '#5fd068']].forEach(([x, y, c]) => {
          p.r(x, y, 22, 22, '#6b4226'); p.r(x + 2, y + 2, 18, 18, c); p.r(x + 6, y + 6, 10, 10, '#fff6e9');
        });
        // floor
        p.r(0, 210, 180, 110, '#b88a5a');
        for (let y = 216; y < 320; y += 12) p.r(0, y, 180, 1, '#a07448');
        // easel with a blank canvas
        p.line(70, 140, 56, 250, '#6b4226'); p.line(110, 140, 124, 250, '#6b4226'); p.line(90, 150, 90, 240, '#6b4226');
        p.r(62, 110, 56, 56, '#6b4226'); p.r(64, 112, 52, 52, '#ffffff'); p.r(60, 166, 60, 4, '#8b5a2b');
        // paint jars + brushes
        [[132, 236, '#e63946'], [142, 236, '#2e86ab'], [152, 236, '#ffd166']].forEach(([x, y, c]) => { p.r(x, y, 8, 10, '#d8f0ff'); p.r(x + 1, y + 4, 6, 6, c); });
        p.r(146, 226, 1, 10, '#8b5a2b'); p.r(135, 228, 1, 8, '#8b5a2b');
        // rug
        p.ellipse(90, 286, 60, 16, '#7ee0b0'); p.ellipse(90, 286, 48, 11, '#5fbf9a');
      });
      RV.img(this, 0, 0, 'bg_artroom').setOrigin(0);
      this.rhea = RV.chars.sprite(this, 270, 520, 'rhea_arp').setScale(4).setFlipX(true);
      this.btns = null;
      this.events.once('shutdown', () => { const s = document.getElementById('rv-studio'); if (s) s.remove(); });
    }

    async play(id) {
      await this.say([
        ['', 'Arunachal Pradesh. Home.'],
        ['rhea', 'I don\'t know what\'s next. So... I\'m going to draw.', 'neutral'],
        ['rhea', 'A blank canvas. My favourite kind of scary.', 'happy'],
      ]);
      if (!this.alive(id)) return;
      for (;;) {
        await new Promise((res) => {
          this.input.enabled = false;                 // the studio takes over the screen
          RV.audio.sfx('select');
          RV.artStudio.open({ gallery: GALLERY, onClose: res });
        });
        if (!this.alive(id)) return;
        this.input.enabled = true;
        const choice = await this.choose();
        if (!this.alive(id)) return;
        if (choice === 'next') break;
      }
      await this.say([
        ['rhea', 'It\'s not perfect. But it\'s mine.', 'happy'],
      ]);
      if (!this.alive(id)) return;
      this.next();
    }

    // after closing the studio: draw some more, or move on
    choose() {
      return new Promise((res) => {
        const a = RV.ui.button(this, RV.W / 2, 560, 240, 46, 'BACK TO DRAWING', () => { a.destroy(); b.destroy(); res('draw'); }, { fill: RV.COL.rose });
        const b = RV.ui.button(this, RV.W / 2, 612, 240, 40, 'CONTINUE', () => { a.destroy(); b.destroy(); res('next'); }, { fill: '#2e9e5b' });
      });
    }
  });
})();
