// The order of the whole game. Each entry is a scene key (+ optional data).
(function (RV) {
  RV.FLOW = [
    { scene: 'Prologue', label: 'Prologue' },
    { scene: 'TravelMap', data: { to: 'cbe' }, label: 'Chapter 1: Coimbatore' },
    { scene: 'RaceToClass', label: 'Race to Class' },
    { scene: 'EscapeShadow', label: 'Escape Abita' },
    { scene: 'Graduation', label: 'Graduation' },
    { scene: 'TravelMap', data: { from: 'cbe', to: 'blr', mode: 'train' }, label: 'Chapter 2: Bangalore' },
    { scene: 'SilkBoard', label: 'First Day at Christ' },
    { scene: 'CubbonChill', label: 'Cubbon Chill' },
    { scene: 'SobhaID', label: 'First Job' },
    { scene: 'DeadlineTyper', label: 'Deadline Typer' },
    { scene: 'MoveIn', label: 'Move-in Day' },
    { scene: 'BurgerStack', label: 'Ecoworld Burger Stack' },
    { scene: 'BigRedButton', label: 'The Big Red Button' },
    { scene: 'TravelMap', data: { from: 'blr', to: 'arp', mode: 'flight' }, label: 'Chapter 3: Arunachal' },
    { scene: 'PaintHills', label: 'Paint the Hills' },
    { scene: 'TryEverything', label: 'Try Everything' },
    { scene: 'TeacherRhea', label: 'Teacher {NAME}' },
    { scene: 'Crossroads', label: 'Crossroads' },
    { scene: 'Cake', label: 'Birthday' },
  ];

  // Saved progress:
  //   idx      where CONTINUE resumes
  //   reached  furthest step ever reached (everything up to it is unlocked in LEVELS)
  //   cleared  steps finished at least once
  RV.flow = {
    reached() { return RV.save.get('reached') || 0; },
    cleared() { return RV.save.get('cleared') || []; },
    isCleared(i) { return this.cleared().indexOf(i) >= 0; },
    markCleared(i) {
      const c = this.cleared();
      if (c.indexOf(i) < 0) { c.push(i); RV.save.set('cleared', c); }
    },
    start(scene, idx) {
      idx = RV.clamp(idx | 0, 0, RV.FLOW.length - 1);
      RV.save.set('idx', idx);
      if (idx > this.reached()) RV.save.set('reached', idx);
      const e = RV.FLOW[idx];
      const go = () => scene.scene.start(e.scene, Object.assign({}, e.data || {}, { flowIdx: idx }));
      const cam = scene.cameras && scene.cameras.main;
      if (cam) { cam.fadeOut(300, 26, 20, 35); cam.once('camerafadeoutcomplete', go); } else go();
    },
    next(scene) {
      const cur = (scene.flowIdx !== undefined && scene.flowIdx !== null) ? scene.flowIdx : (RV.save.get('idx') || 0);
      this.markCleared(cur);
      const i = cur + 1;
      if (i >= RV.FLOW.length) {
        RV.save.set('done', true); RV.save.set('idx', 0);
        scene.scene.start('Title');
        return;
      }
      this.start(scene, i);
    },
  };
})(RV);
