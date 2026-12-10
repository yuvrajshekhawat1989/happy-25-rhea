// Small shared pixel props used across scenes.
(function (RV) {
  const INK = RV.INK;
  RV.common = {
    build(scene) {
      RV.art.make(scene, 'heart', 7, 6, (p) => {
        p.map(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], { '#': '#ff4d6d' });
        p.px(1, 1, '#ffb3c1');
      });
      RV.art.make(scene, 'heart_empty', 7, 6, (p) => {
        p.map(['.##.##.', '#..#..#', '#.....#', '.#...#.', '..#.#..', '...#...'], { '#': '#6b5b7b' });
      });
      RV.art.make(scene, 'star', 7, 7, (p) => {
        p.map(['...#...', '..###..', '#######', '.#####.', '.##.##.', '##...##', '#.....#'], { '#': '#ffd166' });
      });
      RV.art.make(scene, 'spark', 3, 3, (p) => { p.map(['.#.', '###', '.#.'], { '#': '#ffffff' }); });
      RV.art.make(scene, 'dot', 2, 2, (p) => { p.r(0, 0, 2, 2, '#ffffff'); });
      RV.art.make(scene, 'puffball', 5, 5, (p) => { p.circle(2, 2, 2, '#d8d0e0'); });
      RV.art.make(scene, 'cap', 14, 8, (p) => {
        p.r(0, 2, 14, 2, '#111'); p.r(2, 1, 10, 1, '#111'); p.r(4, 4, 6, 3, '#222'); p.r(12, 4, 1, 4, '#ffd166');
        p.outline(INK);
      });
      RV.art.make(scene, 'plane', 18, 9, (p) => {
        p.r(1, 3, 15, 3, '#f2f2f2'); p.r(15, 4, 2, 1, '#f2f2f2'); p.r(1, 1, 2, 3, '#e2557a');
        p.r(6, 5, 5, 3, '#cfcfe0'); p.r(7, 0, 3, 3, '#cfcfe0'); p.r(4, 3, 8, 1, '#7cc6ff');
        p.outline(INK);
      });
      RV.art.make(scene, 'train', 28, 10, (p) => {
        p.r(0, 1, 13, 6, '#2e86ab'); p.r(14, 1, 13, 6, '#2e86ab'); p.r(23, 0, 4, 1, '#2e86ab');
        for (let x = 2; x < 12; x += 3) p.r(x, 2, 2, 2, '#ffd166');
        for (let x = 16; x < 24; x += 3) p.r(x, 2, 2, 2, '#ffd166');
        p.r(0, 5, 27, 1, '#f2f2f2');
        [2, 9, 16, 23].forEach((x) => p.r(x, 7, 2, 2, '#222'));
        p.outline(INK);
      });
      RV.art.make(scene, 'pin', 9, 12, (p) => {
        p.circle(4, 4, 4, '#ff4d6d'); p.r(3, 8, 3, 2, '#ff4d6d'); p.px(4, 10, '#ff4d6d'); p.circle(4, 4, 1, '#fff6e9');
        p.outline(INK);
      });
      RV.art.make(scene, 'phone', 10, 16, (p) => {
        p.r(0, 0, 10, 16, '#2b2140'); p.r(1, 2, 8, 11, '#7cc6ff'); p.r(4, 14, 2, 1, '#8b8b9e');
        p.outline(INK);
      });
    },
  };
})(RV);
