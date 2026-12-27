// Short soft sounds, made on the device. Each note is [pitch, when it starts, how long]. A button's data-snd picks its sound; without one it is a tap.
const SOUNDS = {
  tap: [[520, 0, 0.05]], open: [[440, 0, 0.07], [587, 0.05, 0.1]], back: [[587, 0, 0.07], [440, 0.05, 0.1]], flip: [[300, 0, 0.05], [450, 0.04, 0.08]], star: [[880, 0, 0.1], [1319, 0.07, 0.22]],
  start: [[392, 0, 0.12], [523, 0.08, 0.12], [784, 0.16, 0.25]], make: [[523, 0, 0.15], [659, 0.07, 0.15], [880, 0.14, 0.15], [1175, 0.21, 0.35]], save: [[587, 0, 0.12], [880, 0.09, 0.25]], drop: [[350, 0, 0.07], [233, 0.05, 0.12]],
  almost: [[494, 0, 0.12], [554, 0.09, 0.2]], yes: [[660, 0, 0.25], [990, 0.09, 0.3]], no: [[330, 0, 0.2], [277, 0.13, 0.28]], done: [[523, 0, 0.28], [659, 0.11, 0.28], [784, 0.22, 0.28], [1047, 0.33, 0.45]],
  level: [[523, 0, 0.2], [659, 0.1, 0.2], [784, 0.2, 0.2], [1047, 0.3, 0.3], [1319, 0.42, 0.3], [1568, 0.54, 0.6]],
};
const LOUD = ['yes', 'no', 'almost', 'done', 'level', 'start', 'make'], ROUNDSOUNDS = ['yes', 'no', 'almost', 'done', 'level'];
const keep = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const soundPrefs = () => ({ on: 'all', vol: 50, ...keep.get('sounds') }); let audio;
function play(k) {
  const p = soundPrefs(); if (p.on === 'none' || (p.on === 'rounds' && !ROUNDSOUNDS.includes(k)) || !SOUNDS[k]) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume();
    SOUNDS[k].forEach(([note, at, long]) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + 0.01 + at, top = Math.max(0.0002, (LOUD.includes(k) ? 0.3 : 0.13) * p.vol / 100); o.type = 'triangle'; o.frequency.value = note; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(top, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + long + 0.02); });
  } catch { /* works without sound */ }
}
addEventListener('click', (e) => { const b = e.target.closest?.('button, a, select, input[type=checkbox], summary'); if (!b || b.disabled) return; const k = b.dataset.snd || 'tap'; if (k !== 'none') play(k); }, true);
