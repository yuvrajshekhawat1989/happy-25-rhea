// The whole game sits behind a little lock screen. Only a SHA-256 hash of the code is kept here,
// so the code itself never appears in the (public) source. Once unlocked, this device remembers it.
const LOCK_HASH = '724a3dd761e510535fd6a3a25d669316de5aeb737f3828ee2f9a083252ab3470';
const LOCK_KEY = 'rheaverse_unlocked_v1';

function startGame() {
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
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function showLock() {
  const lock = document.getElementById('lock');
  const input = document.getElementById('lock-code');
  const msg = document.getElementById('lock-msg');
  const box = document.getElementById('lock-box');
  lock.style.display = 'flex';
  // touch-action:none on the body blocks taps on the field on some phones, so focus it by hand
  input.addEventListener('touchend', (e) => { e.preventDefault(); input.focus(); });
  setTimeout(() => input.focus(), 300);
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, 4);
    msg.textContent = '';
    if (input.value.length === 4) check();
  });
  box.addEventListener('submit', (e) => { e.preventDefault(); check(); });

  async function check() {
    if (!window.crypto || !crypto.subtle) { msg.textContent = 'Please open the https:// link.'; return; }
    const h = await sha256(input.value);
    if (h === LOCK_HASH) {
      try { localStorage.setItem(LOCK_KEY, h); } catch (e) { /* private mode: just let her in */ }
      input.blur();
      box.classList.add('open');
      msg.textContent = 'UNLOCKED!';
      setTimeout(() => { lock.style.display = 'none'; startGame(); }, 700);
    } else {
      msg.textContent = 'Nope! Try again.';
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      if (navigator.vibrate) navigator.vibrate(80);
      setTimeout(() => { input.value = ''; }, 350);
    }
  }
}

window.addEventListener('load', () => {
  let ok = false;
  try { ok = localStorage.getItem(LOCK_KEY) === LOCK_HASH; } catch (e) { /* storage blocked */ }
  if (ok) startGame(); else showLock();
});
