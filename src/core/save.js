// Progress saving. localStorage can be unavailable (private mode), so every access is guarded.
(function (RV) {
  const KEY = 'rheaverse_save_v1';
  const data = { idx: 0, done: false, mute: false };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) Object.assign(data, JSON.parse(raw));
  } catch (e) { /* no storage: progress just won't persist */ }

  RV.save = {
    get(k) { return data[k]; },
    set(k, v) {
      data[k] = v;
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
    },
  };
})(RV);
