// Tiny WebAudio synth: no audio files, every sound is made on the spot.
let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + at;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFind(streak) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.16, "sine", 0.16);
  tone(base * 1.5, 0.07, 0.22, "sine", 0.13);
}

export function playMiss() {
  tone(150, 0, 0.2, "triangle", 0.14);
  tone(112, 0.05, 0.24, "triangle", 0.1);
}

export function playHint() {
  tone(880, 0, 0.14, "sine", 0.08);
  tone(1174, 0.1, 0.18, "sine", 0.07);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, "sine", 0.14));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, "triangle", 0.11));
}
