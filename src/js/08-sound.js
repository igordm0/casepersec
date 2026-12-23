/* ===== dźwięki (WebAudio, bez plików) ===== */
let SND_ON = true;
SND_ON = lsGet('casepersec-snd') !== '0';
let ACX = null;
const actx = () => {
  if (!ACX) {
    try {
      ACX = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      report('sound', e);
    }
  }
  if (ACX && ACX.state === 'suspended') ACX.resume();
  return ACX;
};
function tone(f, d, type = 'sine', vol = 0.08, when = 0, slide = 0) {
  const c = actx();
  if (!c) return;
  const t = c.currentTime + when,
    o = c.createOscillator(),
    g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + d + 0.02);
}
function sfx(k) {
  if (!SND_ON) return;
  try {
    switch (k) {
      case 'tick':
        tone(1400, 0.03, 'square', 0.025);
        break;
      case 'open':
        tone(320, 0.12, 'triangle', 0.07, 0, 1.8);
        break;
      case 'drop':
        tone(660, 0.12, 'triangle', 0.07);
        tone(880, 0.16, 'triangle', 0.06, 0.08);
        break;
      case 'pink':
        [660, 830, 990].forEach((f, i) => tone(f, 0.2, 'triangle', 0.07, i * 0.07));
        break;
      case 'red':
        [520, 660, 780, 1040].forEach((f, i) => tone(f, 0.25, 'sawtooth', 0.045, i * 0.08));
        break;
      case 'gold':
        [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.45, 'triangle', 0.08, i * 0.09));
        tone(2093, 0.9, 'sine', 0.05, 0.55);
        break;
      case 'win':
        tone(784, 0.12, 'triangle', 0.07);
        tone(1047, 0.22, 'triangle', 0.07, 0.1);
        break;
      case 'lose':
        tone(300, 0.35, 'sawtooth', 0.05, 0, 0.5);
        break;
      case 'crit':
        tone(1200, 0.08, 'square', 0.05);
        tone(1800, 0.12, 'square', 0.04, 0.05);
        break;
      case 'msg':
        tone(990, 0.08, 'sine', 0.05);
        tone(1320, 0.1, 'sine', 0.04, 0.07);
        break;
      case 'tap':
        tone(520, 0.045, 'sine', 0.03, 0, 1.3);
        break;
      case 'nav':
        tone(420, 0.06, 'sine', 0.028);
        tone(630, 0.07, 'sine', 0.022, 0.035);
        break;
      case 'charge':
        [0, 1, 2, 3, 4, 5, 6].forEach((i) => tone(110 + i * 38, 0.09, 'triangle', 0.05, i * 0.115));
        break;
      case 'shot':
        noise(0.11, 0.12);
        tone(180, 0.05, 'square', 0.03, 0, 0.4);
        break;
      case 'hs':
        noise(0.09, 0.1);
        tone(1250, 0.05, 'triangle', 0.05, 0.01);
        tone(1900, 0.09, 'sine', 0.045, 0.05);
        break;
      case 'boss':
        tone(150, 0.09, 'triangle', 0.07, 0, 0.6);
        break;
      case 'boom':
        tone(90, 0.6, 'sine', 0.18, 0, 0.4);
        tone(180, 0.3, 'triangle', 0.08, 0, 0.5);
        break;
    }
  } catch (e) {
    report('sound', e);
  }
}
const dropSfx = (r) => sfx(r === 4 ? 'gold' : RK(r) >= 5 ? 'red' : RK(r) >= 4 ? 'pink' : 'drop');
function setSnd(v) {
  SND_ON = v;
  lsSet('casepersec-snd', v ? '1' : '0');
  const b = document.getElementById('sndBtn');
  if (b) {
    b.classList.toggle('on', v);
    b.setAttribute('aria-checked', v);
  }
  if (v) sfx('win');
}
