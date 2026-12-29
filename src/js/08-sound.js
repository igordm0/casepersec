/* ===== dźwięki (Web Audio): jedna ścieżka gfx/sfx.mp3 pocięta na próbki + narastający ton liczony na żywo ===== */
let SND_ON = true;
SND_ON = lsGet('casepersec-snd') !== '0';
let ACX = null,
  SMP = null, // rozkodowana ścieżka
  SOF = 0, // przesunięcie, które dodaje dekoder mp3 (różne w Safari i Chrome)
  MIX = null;
/* nazwa: [początek w s, długość w s] */
const SMAP = {
  hit0: [0.15, 0.36],
  hit1: [0.6, 0.36],
  hit2: [1.05, 0.36],
  crit: [1.5, 0.6],
  latch: [2.19, 0.42],
  lid: [2.7, 1],
  tick0: [3.79, 0.045],
  tick1: [3.925, 0.045],
  tick2: [4.06, 0.045],
  whoosh: [4.195, 0.42],
  drop: [4.705, 0.55],
  land0: [5.345, 0.55],
  land1: [5.985, 0.95],
  land2: [7.025, 1.5],
  land3: [8.615, 2.3],
  black: [11.0049, 1.2],
  heart: [12.2949, 0.75],
  gold: [13.1349, 3.4],
  cash: [16.6249, 0.6],
  buy: [17.3149, 0.45],
  win: [17.8549, 0.9],
  lose: [18.8449, 0.7],
  boom: [19.6349, 1.7],
  tap: [21.4249, 0.05],
  nav: [21.5649, 0.12],
  msg: [21.7749, 0.5],
  casing: [22.3649, 0.6],
  flip: [23.0549, 0.16],
  riser: [23.3049, 1.3],
};
const actx = () => {
  if (!ACX) {
    try {
      ACX = new (window.AudioContext || window.webkitAudioContext)();
      const cp = ACX.createDynamicsCompressor();
      cp.threshold.value = -10;
      cp.ratio.value = 5;
      cp.attack.value = 0.002;
      cp.release.value = 0.12;
      MIX = ACX.createGain();
      MIX.gain.value = 0.85;
      MIX.connect(cp);
      cp.connect(ACX.destination);
      loadSmp();
    } catch (e) {
      report('sound', e);
    }
  }
  if (ACX && ACX.state === 'suspended') ACX.resume().catch(() => {});
  return ACX;
};
async function loadSmp() {
  try {
    const raw = await (await fetch('gfx/sfx.mp3?v=' + VERSION)).arrayBuffer(),
      b = await new Promise((ok, no) => ACX.decodeAudioData(raw, ok, no)),
      d = b.getChannelData(0),
      n = Math.floor(b.sampleRate * 0.14);
    let at = 0,
      mx = 0;
    for (let i = 0; i < n; i++)
      if (Math.abs(d[i]) > mx) {
        mx = Math.abs(d[i]);
        at = i;
      }
    // na początku ścieżki jest znacznik w 0,0504 s
    SOF = mx > 0.3 ? at / b.sampleRate - 0.0504 : 0;
    SMP = b;
  } catch (e) {
    report('sound', e);
  }
}
/* próbka: głośność, tempo (wysokość), opóźnienie */
function smp(k, vol = 1, rate = 1, when = 0) {
  if (!SND_ON) return;
  const c = actx(),
    m = SMAP[k];
  if (!c || !SMP || !m) return;
  const s = c.createBufferSource(),
    g = c.createGain();
  s.buffer = SMP;
  s.playbackRate.value = rate;
  g.gain.value = vol;
  s.connect(g);
  g.connect(MIX);
  s.start(c.currentTime + when, Math.max(0, m[0] + SOF), m[1]);
}
/* narastający ton pod taśmą: zwraca funkcję, która go wycisza */
function hum(dur, peak = 0.05) {
  const c = SND_ON && actx();
  if (!c) return () => {};
  const t = c.currentTime,
    g = c.createGain(),
    f = c.createBiquadFilter(),
    os = [1, 1.5, 2.01].map((m) => {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(52 * m, t);
      o.frequency.exponentialRampToValueAtTime(112 * m, t + dur);
      o.connect(f);
      o.start(t);
      return o;
    });
  f.type = 'lowpass';
  f.frequency.setValueAtTime(130, t);
  f.frequency.exponentialRampToValueAtTime(1500, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + dur);
  f.connect(g);
  g.connect(MIX);
  let off = false;
  return () => {
    if (off) return;
    off = true;
    const n = c.currentTime;
    g.gain.cancelScheduledValues(n);
    g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), n);
    g.gain.exponentialRampToValueAtTime(0.0001, n + 0.07);
    os.forEach((o) => o.stop(n + 0.1));
  };
}
let hitI = 0,
  tickI = 0;
const SFX = {
  tick: () => smp('tick' + (tickI = (tickI + 1) % 3), 1, 0.97 + Math.random() * 0.06),
  hit: () => smp('hit' + (hitI = (hitI + 1) % 3), 0.9, 0.94 + Math.random() * 0.12),
  crit: () => smp('crit'),
  open: () => smp('latch'),
  drop: () => smp('land0'),
  pink: () => smp('land2'),
  red: () => smp('land3'),
  gold: () => smp('gold'),
  win: () => smp('win'),
  lose: () => smp('lose'),
  buy: () => smp('buy'),
  cash: () => smp('cash'),
  msg: () => smp('msg'),
  tap: () => smp('tap'),
  nav: () => smp('nav'),
  charge: () => smp('riser'),
  boom: () => smp('boom'),
  shot: () => smp('land0', 0.6, 1.3),
  hs: () => smp('crit', 0.8, 1.2),
  boss: () => smp('drop'),
};
function sfx(k) {
  if (!SND_ON) return;
  try {
    if (SFX[k]) SFX[k]();
    else smp(k);
  } catch (e) {
    report('sound', e);
  }
}
const dropSfx = (r) => sfx(r === 4 ? 'gold' : RK(r) >= 5 ? 'land3' : RK(r) >= 4 ? 'land2' : RK(r) >= 3 ? 'land1' : 'land0');
function setSnd(v) {
  SND_ON = v;
  lsSet('casepersec-snd', v ? '1' : '0');
  const b = document.getElementById('sndBtn');
  if (b) {
    b.classList.toggle('on', v);
    b.setAttribute('aria-checked', v);
  }
  hudTog();
  if (v) sfx('win');
}
// iPhone wpuszcza dźwięk dopiero po dotknięciu: pierwsze dotknięcie wczytuje próbki
document.addEventListener('pointerdown', () => SND_ON && actx(), { once: true, passive: true });
