// Skrzynka 3D: osobny plik dociągany po starcie gry. Wystawia window.CGL, z grą łączy go src/js/15-skrzynka3d.js.
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';

const H = 0.2, // wysokość dolnej części
  D = 0.42;
const clamp = (x) => Math.max(0, Math.min(1, x)),
  seg = (t, a, b) => clamp((t - a) / (b - a)),
  out3 = (x) => 1 - Math.pow(1 - x, 3),
  in3 = (x) => x * x * x,
  back = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2),
  mixv = (a, b, k) => a + (b - a) * k;

// sprężyny: pole, prędkość, sztywność, tłumienie
const SPR = [
  ['r', 'vr', 620, 27],
  ['p', 'vp', 620, 27],
  ['s', 'vs', 760, 30],
  ['lid', 'vl', 240, 26],
];

async function geometry(url) {
  const buf = await (await fetch(url)).arrayBuffer(),
    n = new Uint32Array(buf, 0, 1)[0],
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const base = 4 + n + ((4 - (n % 4)) % 4),
    out = {};
  for (const p of head) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(buf, base + p.p, p.n * 3), 3));
    g.setAttribute('normal', new BufferAttribute(new Int8Array(buf, base + p.o, p.n * 3), 3, true));
    g.setAttribute('uv', new BufferAttribute(new Uint16Array(buf, base + p.u, p.n * 2), 2, true));
    g.setIndex(new BufferAttribute(new Uint16Array(buf, base + p.i, p.c), 1));
    out[p.name] = { g, at: p.at };
  }
  return out;
}

// otoczenie do odbić: okno, niebo i lampa zamiast ciężkiego HDR
function surroundings(gl) {
  const s = new Scene(),
    b = new BoxGeometry(1, 1, 1),
    add = (c, k, x, y, z, w, h, d) => {
      const m = new Mesh(b, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k) }));
      m.position.set(x, y, z);
      m.scale.set(w, h, d);
      s.add(m);
    };
  s.add(new Mesh(new BoxGeometry(12, 7, 12), new MeshBasicMaterial({ color: 0x39414c, side: BackSide })));
  add('#4a525e', 1, 0, -3.3, 0, 12, 0.2, 12);
  add('#ffd9a0', 13, -5, 1.6, 2.2, 0.2, 2.6, 3.2);
  add('#bcd6ff', 5, 1.5, 3.2, 3.5, 4, 0.2, 2.4);
  add('#ffc27a', 9, 4.6, 1.4, -1.5, 0.3, 1, 1.2);
  add('#c9d6ea', 3.2, 0.5, 1.6, 5.7, 7, 1.7, 0.2);
  add('#26313d', 1, 0, -1.6, -5.8, 12, 3, 0.2);
  const p = new PMREMGenerator(gl),
    t = p.fromScene(s, 0.03).texture;
  p.dispose();
  return t;
}

const CGL = {
  ready: false,
  async init(canvas, dir, ver) {
    const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    gl.outputColorSpace = SRGBColorSpace;
    gl.toneMapping = ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.86;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = PCFSoftShadowMap;
    const q = '?v=' + ver,
      L = new TextureLoader(),
      tex = async (n, cs) => {
        const t = await L.loadAsync(dir + n + q);
        t.flipY = false;
        t.colorSpace = cs;
        t.anisotropy = 4;
        return t;
      };
    const [parts, col, orm, nrm, msk] = await Promise.all([
      geometry(dir + 'crate.bin' + q),
      tex('crate-col.webp', SRGBColorSpace),
      tex('crate-orm.webp', NoColorSpace),
      tex('crate-nrm.webp', NoColorSpace),
      tex('crate-msk.webp', NoColorSpace),
    ]);
    const scene = new Scene();
    scene.environment = surroundings(gl);
    scene.environmentIntensity = 0.62;
    const uni = { uTint: { value: new Color('#6d7a4a') }, uMask: { value: msk } },
      mat = new MeshStandardMaterial({
        map: col,
        aoMap: orm,
        roughnessMap: orm,
        metalnessMap: orm,
        normalMap: nrm,
        metalness: 1,
        roughness: 1,
      });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uTint;\nuniform sampler2D uMask;')
        .replace(
          '#include <map_fragment>',
          '#include <map_fragment>\nfloat mk=texture2D(uMask,vMapUv).r;\nfloat lum=dot(diffuseColor.rgb,vec3(.333));\ndiffuseColor.rgb=mix(diffuseColor.rgb,uTint*(lum*2.55)+max(0.,lum-.62)*.25,mk);',
        );
    };
    const crate = new Group(),
      M = {};
    for (const k of ['Base', 'Lid', 'Latch0', 'Latch1']) {
      const m = new Mesh(parts[k].g, mat);
      m.position.fromArray(parts[k].at);
      m.castShadow = m.receiveShadow = true;
      crate.add(m);
      M[k] = m;
    }
    // tabliczka z nazwą skrzynki
    const pc = Object.assign(document.createElement('canvas'), { width: 512, height: 208 }),
      pt = new CanvasTexture(pc);
    pt.colorSpace = SRGBColorSpace;
    const plate = new Mesh(
      new PlaneGeometry(0.146, 0.0593),
      new MeshStandardMaterial({ map: pt, transparent: true, roughness: 0.7, metalness: 0.1 }),
    );
    plate.position.set(0, H * 0.52, D / 2 + 0.0218);
    crate.add(plate);
    // światło ze środka
    const pix = (w, h, fn) => {
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }),
        x = c.getContext('2d'),
        d = x.createImageData(w, h);
      for (let j = 0, i = 0; j < h; j++)
        for (let k = 0; k < w; k++, i += 4) {
          d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
          d.data[i + 3] = 255 * clamp(fn((k + 0.5) / w, (j + 0.5) / h));
        }
      x.putImageData(d, 0, 0);
      return new CanvasTexture(c);
    };
    const add = (o) =>
      new MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        toneMapped: false,
        ...o,
      });
    const inside = new Mesh(
      new PlaneGeometry(0.59, 0.35),
      add({
        color: '#ffe3a6',
        map: pix(64, 64, (u, v) => 1 - 0.45 * Math.hypot(u - 0.5, v - 0.5) * 2),
      }),
    );
    inside.rotation.x = -Math.PI / 2;
    inside.position.y = H - 0.045;
    crate.add(inside);
    // snop: szerszy u góry, miękki na bokach i gasnący ku górze
    const rayT = pix(64, 96, (u, v) => {
        const up = 1 - v,
          half = 0.16 + up * 0.27,
          e = clamp(1 - Math.abs(u - 0.5) / half);
        return e * e * (3 - 2 * e) * Math.pow(1 - up, 1.7) * 0.95;
      }),
      rays = [];
    for (let i = 0; i < 9; i++) {
      const r = new Mesh(
        new PlaneGeometry(0.17 + (i % 3) * 0.07, 0.95),
        add({ color: i % 2 ? '#ffd27a' : '#fff0cf', map: rayT }),
      );
      r.geometry.translate(0, 0.475, 0);
      r.position.set((i / 8 - 0.5) * 0.5, H - 0.04, ((i * 7) % 5) * 0.05 - 0.1);
      r.rotation.set(0.1, 0, -(i / 8 - 0.5) * 0.75);
      crate.add(r);
      rays.push(r);
    }
    const lamp = new PointLight('#ffd48a', 0, 2.2, 1.6);
    lamp.position.set(0, H + 0.08, 0.02);
    crate.add(lamp);
    const root = new Group();
    root.add(crate);
    // cień rzucany i kontaktowy
    const sh = new Mesh(new PlaneGeometry(4, 4), new ShadowMaterial({ opacity: 0.5, color: '#120c06' }));
    sh.rotation.x = -Math.PI / 2;
    sh.receiveShadow = true;
    const ct = new Mesh(
      new PlaneGeometry(1.1, 0.84),
      new MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        color: '#0d0905',
        opacity: 0.85,
        map: pix(96, 72, (u, v) => {
          // pełny pod dnem, miękko znika poza obrysem skrzynki
          const dx = Math.max(0, Math.abs(u - 0.5) - 0.24) / 0.24,
            dy = Math.max(0, Math.abs(v - 0.5) - 0.2) / 0.28,
            e = clamp(1 - Math.hypot(dx, dy));
          return e * e * (3 - 2 * e);
        }),
      }),
    );
    ct.rotation.x = -Math.PI / 2;
    ct.position.y = 0.002;
    root.add(sh, ct);
    scene.add(root);
    const sun = new DirectionalLight('#ffe9cc', 3.1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.012;
    Object.assign(sun.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: 0.1, far: 8 });
    scene.add(sun, sun.target, new HemisphereLight('#bcd0ee', '#3a4454', 0.7));
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.ready = false;
      this.onlost && this.onlost();
    });
    Object.assign(this, {
      gl,
      scene,
      crate,
      root,
      M,
      inside,
      rays,
      lamp,
      sun,
      sh,
      ct,
      uni,
      pc,
      pt,
      cam: new PerspectiveCamera(30, 1.6, 0.05, 30),
    });
    this.a = {};
    this.rest();
    this.ready = true;
    this.sheen('#6d7a4a', '');
  },
  // kolor farby i napis na tabliczce
  sheen(hex, name) {
    this.uni.uTint.value.set(hex);
    const x = this.pc.getContext('2d'),
      t = String(name || 'CASEperSEC').toUpperCase(),
      w = t.split(' '),
      lines = [''];
    x.clearRect(0, 0, 512, 208);
    x.fillStyle = 'rgba(236,228,208,.95)';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (const s of w) {
      const l = lines[lines.length - 1];
      if (l && (l + ' ' + s).length > 10 && lines.length < 3) lines.push(s);
      else lines[lines.length - 1] = l ? l + ' ' + s : s;
    }
    let fs = lines.length === 1 ? 112 : lines.length === 2 ? 88 : 62;
    const font = () => (x.font = `${fs}px "Saira Stencil One",sans-serif`);
    font();
    while (fs > 26 && Math.max(...lines.map((l) => x.measureText(l).width)) > 476) {
      fs -= 4;
      font();
    }
    lines.forEach((l, i) => x.fillText(l, 256, 108 + (i - (lines.length - 1) / 2) * fs * 0.98));
    this.pt.needsUpdate = true;
    this.kick();
  },
  // miejsce, w którym stoi skrzynka: home (warsztat), view (ekran skrzynki), open (otwieranie)
  place(mode, box) {
    const c = this.cam,
      r = this.root;
    this.mode = mode;
    c.clearViewOffset();
    const dpr = Math.min(devicePixelRatio || 1, 2),
      w = Math.max(2, box.w),
      h = Math.max(2, box.h);
    this.gl.setPixelRatio(dpr);
    this.gl.setSize(w, h, false);
    // na warsztacie cień kończy się tam, gdzie blat, inaczej kładłby się na ścianie
    const bench = mode === 'home';
    this.sh.scale.set(bench ? 0.404 : 1, bench ? 0.181 : 1, 1);
    this.sh.position.set(bench ? -0.31 : 0, 0, bench ? 0.154 : 0);
    if (mode === 'home') {
      // ta sama kamera co w wyrenderowanym tle, płótno pokazuje tylko jego wycinek
      this.set([0, 1.5, 4.3], [0, 1.45, 0]);
      c.fov = 48.46;
      c.aspect = box.sw / box.sh;
      c.setViewOffset(box.sw, box.sh, box.x, box.y, w, h);
      r.position.set(-1.455, 0.927, 0.42);
      r.scale.setScalar(1.2);
      this.yaw0 = 0.26;
      this.light([-3.2, 3.7, 3.4], 3.4);
    } else if (mode === 'view') {
      this.set([0, 0.6, 1.72], [0, 0.17, 0]);
      c.aspect = w / h;
      c.fov = c.aspect > 1.25 ? 28 : (2 * Math.atan(Math.tan(0.244) * (1.25 / c.aspect)) * 180) / Math.PI;
      r.position.set(0, 0, 0);
      r.scale.setScalar(1);
      this.yaw0 = -0.42;
      this.light([-1.6, 2.2, 1.9], 3.2);
    } else {
      this.set([0, 0.8, 1.95], [0, 0.17, 0]);
      c.aspect = w / h;
      c.fov = (2 * Math.atan(0.45 / Math.max(1.6, c.aspect)) * 180) / Math.PI;
      r.position.set(0, 0, 0);
      r.scale.setScalar(1);
      this.yaw0 = -0.16;
      this.light([-1.75, 1.9, 1.15], 3.6);
    }
    c.updateProjectionMatrix();
    this.kick();
  },
  set(p, t) {
    this.p0 = new Vector3(...p);
    this.t0 = new Vector3(...t);
  },
  light(v, k) {
    this.sun.position
      .set(...v)
      .multiplyScalar(this.root.scale.x)
      .add(this.root.position);
    this.sun.target.position.copy(this.root.position);
    this.sun.intensity = k;
    const s = this.sun.shadow.camera,
      q = this.root.scale.x;
    s.left = s.bottom = -q;
    s.right = s.top = q;
    s.far = 9;
    s.updateProjectionMatrix();
  },
  // uderzenie: side −1..1 to miejsce dotknięcia. Każde ustawia ten sam wychył od zera, więc szybkie stukanie się nie sumuje
  hit(side = 0, crit = false) {
    if (!this.ready) return;
    const a = this.a,
      k = crit ? 1.5 : 1;
    a.r = -Math.max(-1, Math.min(1, side)) * 0.055 * k;
    a.p = 0.05 * k;
    a.s = k;
    a.vr = a.vp = a.vs = 0;
    if (crit) {
      // kryt: zatrzaski puszczają, wieko odskakuje i samo się zamyka; przy kolejnych krytach z rzędu zostaje otwarte
      const now = performance.now();
      a.pop = now - (this.popAt || -9999) < 1100 ? 1 : 0.42;
      this.popAt = now;
    }
    this.kick();
  },
  // gorączka: odpięte zatrzaski, uchylone wieko i światło w środku (tylko na blacie)
  fever(on) {
    if (!this.ready) return;
    this.a.hot = on;
    this.kick();
  },
  spin(v) {
    this.a.vyaw += v;
    this.kick();
  },
  rest() {
    // r, p, s: przechył na bok, w tył i ściśnięcie; lid, la: wieko i zatrzaski
    Object.assign(this.a, {
      r: 0,
      vr: 0,
      p: 0,
      vp: 0,
      s: 0,
      vs: 0,
      lid: 0,
      vl: 0,
      la: 0,
      glow: 0,
      yaw: 0,
      vyaw: 0,
      sh: 0,
      pop: 0,
    });
    this.seq = null;
  },
  // otwieranie: on(nazwa) dostaje kolejne momenty, żeby gra dołożyła dźwięk, wibrację i losowanie
  open(full, on) {
    this.rest();
    const E = full
      ? [
          [0.25, 'drop'],
          [0.56, 'latch'],
          [0.8, 'latch'],
          [1.04, 'lid'],
          [1.5, 'burst'],
          [1.66, 'done'],
        ]
      : [
          [0.02, 'latch'],
          [0.14, 'lid'],
          [0.44, 'burst'],
          [0.56, 'done'],
        ];
    this.seq = { t0: performance.now(), full, on, E, i: 0 };
    this.kick();
  },
  skip() {
    const s = this.seq;
    if (!s) return;
    this.seq = null;
    s.on('done');
  },
  kick() {
    if (this.raf || !this.ready) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame((t) => this.tick(t));
  },
  pose(lid, l0, l1, glow) {
    const { M } = this;
    M.Lid.rotation.x = -lid;
    M.Latch0.rotation.x = l0;
    M.Latch1.rotation.x = l1;
    this.inside.material.opacity = clamp(glow * 1.1);
    this.lamp.intensity = glow * 3.4;
    const now = performance.now() / 1000;
    this.rays.forEach(
      (r, i) => (r.material.opacity = clamp(glow * clamp(lid * 1.4 - 0.12)) * (0.2 + 0.1 * Math.sin(now * (3 + i) + i * 2))),
    );
  },
  tick(now) {
    this.raf = 0;
    if (!this.ready) return;
    const dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000));
    this.last = now;
    const { cam: c, crate: k, a } = this;
    let alive = false,
      px = 0,
      py = 0;
    c.position.copy(this.p0);
    const tg = this.t0.clone();
    if (this.seq) {
      const s = this.seq,
        t = (now - s.t0) / 1000;
      alive = true;
      while (s.i < s.E.length && t >= s.E[s.i][0]) {
        const e = s.E[s.i++][1];
        if (e === 'drop') a.sh = 0.016;
        if (e === 'latch') a.sh = 0.006;
        if (e === 'lid') a.sh = 0.01;
        if (e === 'done') this.seq = null;
        s.on(e);
      }
      const f = s.full;
      let y = 0,
        rz = 0;
      if (f) {
        y = t < 0.25 ? 0.95 * (1 - Math.pow(t / 0.25, 2)) : Math.max(0, 0.032 * Math.sin(seg(t, 0.25, 0.39) * Math.PI));
        rz = t < 0.25 ? 0.05 : 0.05 * Math.cos(seg(t, 0.25, 0.5) * 9) * (1 - seg(t, 0.25, 0.5));
      }
      const l0 = back(seg(t, f ? 0.56 : 0, f ? 0.68 : 0.08)) * 1.9 * (t > (f ? 0.56 : 0)),
        l1 = back(seg(t, f ? 0.8 : 0.03, f ? 0.92 : 0.11)) * 1.9 * (t > (f ? 0.8 : 0.03)),
        lid = t > (f ? 1.04 : 0.14) ? back(seg(t, f ? 1.04 : 0.14, f ? 1.5 : 0.44)) * 1.85 : 0,
        gl = f ? 0.12 * seg(t, 0.56, 0.7) + 0.2 * seg(t, 0.8, 0.95) + seg(t, 1.04, 1.3) : seg(t, 0.12, 0.3) * 1.25,
        pu = in3(seg(t, f ? 1.12 : 0.16, f ? 1.7 : 0.6));
      k.position.y = y;
      k.rotation.set(0, this.yaw0 * (1 - pu), rz);
      k.scale.set(1, 1, 1);
      this.pose(lid, l0, l1, gl);
      c.position.set(mixv(this.p0.x, 0, pu), mixv(this.p0.y, 0.92, pu), mixv(this.p0.z, 0.42, pu));
      tg.set(0, mixv(this.t0.y, 0.12, pu), 0);
      this.ct.material.opacity = 0.85 * (1 - clamp(y * 1.6));
    } else {
      const hot = a.hot && this.mode === 'home',
        open = hot || a.pop > 0;
      a.pop = Math.max(0, a.pop - dt);
      const goal = { r: 0, p: 0, s: 0, lid: a.pop > 0.16 ? 0.85 : hot ? 0.34 : 0 };
      // stały mały krok: ruch jest taki sam przy 30, 60 i 120 klatkach
      for (let left = dt; left > 0; left -= 1 / 240) {
        const h = Math.min(left, 1 / 240);
        for (const [x, v, k1, d] of SPR) {
          a[v] += ((goal[x] - a[x]) * k1 - a[v] * d) * h;
          a[x] += a[v] * h;
        }
        if (a.lid < 0) {
          a.lid = 0;
          a.vl = 0;
        }
      }
      for (const [x, v] of SPR) {
        if (Math.abs(a[v]) > 0.01 || Math.abs(a[x] - goal[x]) > 0.0015) alive = true;
        else {
          a[x] = goal[x];
          a[v] = 0;
        }
      }
      // zatrzaski wiszą odpięte, dopóki wieko nie siądzie
      const lt = open || a.lid > 0.03 ? 1.9 : 0;
      a.la += (lt - a.la) * Math.min(1, dt * (lt ? 34 : 20));
      if (Math.abs(lt - a.la) > 0.01) alive = true;
      else a.la = lt;
      const gt = a.pop > 0.1 ? 1 : hot ? 0.85 : 0;
      a.glow += (gt - a.glow) * Math.min(1, dt * 12);
      if (Math.abs(gt - a.glow) > 0.01) alive = true;
      else a.glow = gt;
      if (Math.abs(a.vyaw) > 0.003) {
        a.yaw += a.vyaw * dt;
        a.vyaw *= Math.exp(-3.2 * dt);
        alive = true;
      }
      if (open) alive = true;
      // kołysze się na krawędzi dna: środek unosi się tyle, żeby nic nie weszło w blat
      k.position.y = Math.abs(Math.sin(a.r)) * 0.33 + Math.abs(Math.sin(a.p)) * 0.21;
      k.rotation.set(-a.p, this.yaw0 + a.yaw, a.r);
      k.scale.set(1 + a.s * 0.022, 1 - a.s * 0.05, 1 + a.s * 0.022);
      this.pose(a.lid, a.la, a.la, a.glow);
      this.ct.material.opacity = 0.85;
    }
    if (a.sh > 0.0004) {
      px = (Math.random() - 0.5) * a.sh * 2;
      py = (Math.random() - 0.5) * a.sh * 2;
      a.sh *= Math.exp(-11 * dt);
      alive = true;
    }
    c.position.x += px;
    c.position.y += py;
    c.lookAt(tg.x + px, tg.y + py, tg.z);
    this.gl.render(this.scene, c);
    if (alive) this.kick2();
  },
  kick2() {
    this.raf = requestAnimationFrame((t) => this.tick(t));
  },
};
window.CGL = CGL;
