// Progress saving. localStorage can be unavailable (private mode), so every access is guarded.
// Progress can also be written to / read from a .json save file (main menu: SAVE FILE / LOAD FILE),
// so a game can move to another phone or browser and pick up exactly where it was.
(function (RV) {
  const KEY = 'rheaverse_save_v1';
  const GALLERY = 'rheaverse_gallery_v1';   // Art Studio drawings travel with the save file too
  const data = { idx: 0, done: false, mute: false };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) Object.assign(data, JSON.parse(raw));
  } catch (e) { /* no storage: progress just won't persist */ }

  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ } };

  RV.save = {
    get(k) { return data[k]; },
    set(k, v) { data[k] = v; write(); },

    // Download everything as rheaverse-save-YYYY-MM-DD.json
    exportFile() {
      let gallery = [];
      try { gallery = JSON.parse(localStorage.getItem(GALLERY) || '[]'); } catch (e) { /* none */ }
      const file = { game: 'rheaverse', version: 1, savedAt: new Date().toISOString(), progress: data, gallery };
      const blob = new Blob([JSON.stringify(file)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'rheaverse-save-' + new Date().toISOString().slice(0, 10) + '.json';
      (document.fullscreenElement || document.getElementById('game') || document.body).appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    },

    // Ask for a save file; calls done(true) once it is loaded, done(false, reason) if not.
    importFile(done) {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.style.display = 'none';
      (document.fullscreenElement || document.getElementById('game') || document.body).appendChild(input);
      input.addEventListener('change', () => {
        const f = input.files && input.files[0];
        input.remove();
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          let file;
          try { file = JSON.parse(reader.result); } catch (e) { done(false, 'That file isn\'t a save file.'); return; }
          if (!file || file.game !== 'rheaverse' || typeof file.progress !== 'object') { done(false, 'That file isn\'t a Rheaverse save.'); return; }
          const mute = data.mute;                       // sound setting stays with this device
          Object.keys(data).forEach((k) => delete data[k]);
          Object.assign(data, { idx: 0, done: false }, file.progress, { mute });
          if (!RV.FLOW[data.idx]) data.idx = 0;
          write();
          if (Array.isArray(file.gallery)) { try { localStorage.setItem(GALLERY, JSON.stringify(file.gallery)); } catch (e) { /* storage full */ } }
          done(true);
        };
        reader.onerror = () => done(false, 'Couldn\'t read that file.');
        reader.readAsText(f);
      });
      input.click();
    },
  };
})(RV);
