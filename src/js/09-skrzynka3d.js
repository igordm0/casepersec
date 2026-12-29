/* ===== skrzynka 3D: ładowanie gl.js, kolory farby i miejsce płótna ===== */
/* kolor korpusu jak na prawdziwych skrzynkach: większość jest żółta */
const PAINT = {
  'Fever Case': '#c7571a',
  'Gallery Case': '#c7571a',
  'Kilowatt Case': '#c7571a',
  'Dreams & Nightmares Case': '#8f6f78',
  'Danger Zone Case': '#8e2f22',
  'CS20 Case': '#a98a0c',
  'eSports 2013 Case': '#8d2f20',
  'eSports 2013 Winter Case': '#2d5fa8',
  'eSports 2014 Summer Case': '#6b9a22',
  'CS:GO Weapon Case': '#2b2e33',
  'CS:GO Weapon Case 2': '#2b2e33',
  'CS:GO Weapon Case 3': '#2b2e33',
  'Operation Bravo Case': '#2b2e33',
};
const PAINTK = { case: '#b9851b', sticker: '#3c4654', souvenir: '#8c7434', collection: '#4c5a3a', custom: '#6d2b2b' };
const paintOf = (c) => PAINT[c.name] || PAINTK[kindOf(c)] || PAINTK.case;
const shortCase = (c) =>
  String(c.name)
    .replace(/ (Weapon )?Case$/, '')
    .replace(/ (Sticker )?Capsule$/, '')
    .replace(/ Collection$/, '');
const GLB = { cv: null, state: 0, at: '', key: '' };
const glOk = () => GLB.state === 2 && window.CGL && CGL.ready;
/* scena w tle ma stałe proporcje 1,6 i zawsze zakrywa okno; te same liczby dostaje kamera skrzynki */
const STG = { w: 0, h: 0, x: 0, y: 0 };
function stage() {
  const W = innerWidth,
    H = innerHeight;
  STG.w = Math.max(W, H * 1.6);
  STG.h = STG.w / 1.6;
  STG.x = (W - STG.w) / 2;
  STG.y = (H - STG.h) * 0.46;
  const s = document.documentElement.style;
  for (const k of ['w', 'h', 'x', 'y']) s.setProperty('--st' + k, STG[k].toFixed(1) + 'px');
}
stage();
addEventListener('resize', () => {
  stage();
  GLB.at = '';
  glSync();
});
function glLoad() {
  if (GLB.state) return;
  GLB.state = 1;
  const t = document.createElement('canvas');
  if (!(window.WebGL2RenderingContext && t.getContext('webgl2'))) {
    GLB.state = 3;
    document.body.classList.add('no3d');
    return;
  }
  const s = document.createElement('script');
  s.src = 'gl.js?v=' + VERSION;
  s.onerror = () => {
    GLB.state = 3;
    document.body.classList.add('no3d');
  };
  s.onload = async () => {
    try {
      const cv = (GLB.cv = document.createElement('canvas'));
      cv.className = 'glc';
      cv.setAttribute('aria-hidden', 'true');
      await document.fonts.load('40px "Saira Stencil One"').catch(() => {});
      await CGL.init(cv, 'gfx/', VERSION);
      CGL.onlost = () => {
        GLB.state = 3;
        document.body.classList.add('no3d');
        cv.remove();
      };
      GLB.state = 2;
      document.body.classList.add('has3d');
      glSync();
    } catch (e) {
      report('3d', e);
      GLB.state = 3;
      document.body.classList.add('no3d');
    }
  };
  document.head.appendChild(s);
}
/* wstawia jedno wspólne płótno tam, gdzie teraz potrzebna jest skrzynka */
function glPut(mode, box, c) {
  if (!glOk() || !box) return;
  if (GLB.cv.parentNode !== box) {
    box.prepend(GLB.cv);
    GLB.at = '';
  }
  const r = GLB.cv.getBoundingClientRect(); // na blacie płótno wystaje poza pole stukania, żeby nic nie ucinało skrzynki
  GLB.cv.style.visibility = r.width < 2 ? 'hidden' : '';
  if (r.width < 2) return;
  const at = [mode, r.left | 0, r.top | 0, r.width | 0, r.height | 0].join();
  const key = c ? c.name : '';
  if (GLB.key !== key && c) {
    GLB.key = key;
    CGL.sheen(paintOf(c), shortCase(c));
  }
  if (GLB.at !== at) {
    GLB.at = at;
    CGL.rest();
    CGL.place(mode, { w: r.width, h: r.height, sw: STG.w, sh: STG.h, x: r.left - STG.x, y: r.top - STG.y });
  }
}
/* odświeża skrzynkę po zmianie ekranu, celu albo wielkości okna */
function glSync() {
  if (!D) return;
  glLoad();
  if (!glOk() || opOn()) return;
  if (pane === 'click') glPut('home', $('coinwrap'), homeCase());
  else if (pane === 'cases' && cur != null) glPut('view', $('cvBox'), D.cases[cur]);
}
/* obracanie skrzynki palcem na jej ekranie */
{
  const b = $('cvBox');
  let x = null,
    v = 0;
  b.addEventListener('pointerdown', (e) => {
    x = e.clientX;
    v = 0;
    b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointermove', (e) => {
    if (x == null || !glOk()) return;
    const d = (e.clientX - x) * 0.011;
    x = e.clientX;
    v = v * 0.6 + d * 24;
    CGL.a.yaw += d;
    CGL.kick();
  });
  const up = () => {
    if (x != null && glOk()) CGL.spin(v);
    x = null;
  };
  b.addEventListener('pointerup', up);
  b.addEventListener('pointercancel', up);
}
