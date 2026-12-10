window.addEventListener('load', () => {
  RV.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: RV.W,
    height: RV.H,
    backgroundColor: RV.COL.ink,
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 3 },
    scene: RV.scenes,
  });
});
