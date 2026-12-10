RV.register(class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const t = this.add.text(RV.W / 2, RV.H / 2, 'loading...', { fontFamily: 'monospace', fontSize: '16px', color: '#fff6e9' }).setOrigin(0.5);
    this.load.on('loaderror', (f) => console.warn('Could not load custom art:', f.src, '- using placeholder.'));
    this.load.on('complete', () => t.destroy());
    RV.chars.preload(this);
  }

  create() {
    const ready = () => {
      if (this._started) return;
      this._started = true;
      RV.chars.build(this);
      RV.common.build(this);
      if (RV.START_AT !== null && !isNaN(RV.START_AT)) RV.flow.start(this, RV.START_AT);
      else this.scene.start('Title');
    };
    const fonts = (document.fonts && document.fonts.load)
      ? Promise.all([document.fonts.load('16px "Press Start 2P"'), document.fonts.load('20px "VT323"')])
      : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 3000))]).then(ready, ready);
  }
});
