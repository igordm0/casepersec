/* ===== konto: wspólny postęp na kilku urządzeniach ===== */
let lastInput = Date.now();
document.addEventListener(
  'pointerdown',
  () => {
    lastInput = Date.now();
  },
  true,
);
G.clean = Save.cleanRemote;
G.report = report;
/* widoczny stan zapisu na koncie */
let syncState = '';
G.setSync = (state, text) => {
  if (state === 'error' && syncState !== 'error')
    toast(`⚠️ ${text || 'Nie udało się zapisać na koncie. Spróbuję ponownie'}`, 3500);
  syncState = state;
  renderSync();
};
function renderSync() {
  const e = $('syncI'),
    off = !navigator.onLine,
    st = off ? 'off' : syncState || 'local';
  e.className = 'synci ' + st;
  e.title = {
    ok: 'Zapisane na koncie',
    sending: 'Zapisuję…',
    error: 'Zapis na koncie nie działa',
    off: 'Brak internetu, gram lokalnie',
    local: 'Zapis na tym urządzeniu',
  }[st];
  e.setAttribute('aria-label', e.title);
}
addEventListener('online', renderSync);
addEventListener('offline', renderSync);
G.active = () => Date.now() - lastInput < 120000;
G.SS = () => {
  S.sig = sigOf(S);
  return JSON.parse(JSON.stringify(S));
};
G.away = false;
G.setAway = (v) => {
  G.away = !!v;
  $('m-away').classList.toggle('on', G.away);
  if (G.away) {
    spinning = false;
  }
};
$('awayGo').addEventListener('click', () => {
  G.setAway(false);
  lastInput = Date.now();
  G.claim && G.claim().then(() => toast('✅ Grasz teraz na tym urządzeniu', 2200));
  G.net && G.net.push(true);
});
G.login = null;
G.synced = 0;
G.applyCloud = (o) => {
  const cl = o && o.last;
  offSince = cl;
  if (D && cl)
    setTimeout(() => {
      if (!G.away) offline(cl);
    }, 700);
  if (o && o.rid === RESET_ID && (o.sig ? o.sig !== sigOf(o) : Date.now() > SIG_REQ)) {
    flag('podrobiony zapis w chmurze');
    return;
  }
  if (S.nick && (S.opened || S.clicks)) backup('przed wczytaniem z konta');
  if (!o || o.rid !== RESET_ID) o = { nick: (o && o.nick) || S.nick || '', rid: RESET_ID, rev: Date.now(), money: 5 };
  const n = JSON.parse(JSON.stringify(BASE));
  S = Object.assign(n, o);
  S.st = Object.assign({}, BASE.st, o.st);
  S.daily = Object.assign({}, BASE.daily, o.daily);
  S.ach = o.ach || {};
  S.boost = Object.assign({ until: 0, lvl: 0 }, o.boost);
  fixState();
  runMigrations();
  if (D) settlePending();
  prevCore = core();
  syncM();
  S.sig = sigOf(S);
  lsSet(KEY, JSON.stringify(S));
  cur = null;
  conSel = [];
  upSel = [];
  jSel = [];
  $('caseView').hidden = true;
  $('caseList').hidden = false;
  renderTop();
  renderLvl();
  renderProf();
  renderRank();
  ({ inv: renderInv, work: renderWork, casino: renderJack })[pane]?.();
  $('m-nick').classList.toggle('on', !S.nick);
};
G.syncInfo = (m) => {
  G.synced = Date.now();
  if (m) toast(m, 2600);
  if (pane === 'prof') renderAcct();
};
G.wipe = () => {
  wiping = true;
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(BAK);
    localStorage.removeItem(BACKUPS);
  } catch (e) {
    report('czyszczenie', e);
  }
  location.reload();
};
let acMode = 'reg';
function renderAcct() {
  if (G.login) {
    $('acSt').textContent = G.synced
      ? '☁️ ' + new Date(G.synced).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
      : '☁️';
    $('acInfo').textContent =
      `Zalogowano jako ${G.login}. Postęp zapisuje się w chmurze i synchronizuje między urządzeniami. Na drugim urządzeniu wejdź w Profil → Zaloguj się.`;
    $('acBtns').innerHTML = '<button class="ghost" id="acOut">Wyloguj</button>';
  } else {
    $('acSt').textContent = '';
    $('acInfo').textContent =
      'Załóż konto, żeby grać tym samym postępem na telefonie i komputerze. Masz już konto? Zaloguj się – postęp z konta zastąpi ten na tym urządzeniu.';
    $('acBtns').innerHTML =
      '<button class="btn" id="acReg">Załóż konto</button><button class="ghost" id="acIn">Zaloguj się</button>';
  }
}
$('acBtns').addEventListener('click', (e) => {
  const id = e.target.closest('button')?.id;
  if (!id) return;
  if (id === 'acOut') {
    if (e.target.dataset.arm) {
      G.acct && G.acct.logout();
    } else {
      e.target.dataset.arm = 1;
      e.target.textContent = 'Na pewno? Postęp zostanie na koncie, z tego urządzenia zniknie';
      setTimeout(() => renderAcct(), 4000);
    }
    return;
  }
  openAcct(id === 'acReg' ? 'reg' : 'login');
});
let gateOn = false,
  gateOff = false;
const LOGF = 'casepersec-logged';
function openAcct(mode) {
  acMode = mode;
  $('acT').textContent = gateOn
    ? mode === 'reg'
      ? 'Załóż konto, żeby grać'
      : 'Zaloguj się'
    : mode === 'reg'
      ? 'Załóż konto'
      : 'Zaloguj się';
  $('acD').textContent =
    (gateOff ? '⚠️ Brak połączenia z serwerem – połącz się z internetem, żeby się zalogować. ' : '') +
    (mode === 'reg'
      ? gateOn
        ? 'Gra wymaga konta (login + hasło). Twój obecny postęp z tego urządzenia zostanie zapisany na koncie. Login służy tylko do logowania – w rankingu widać nick.'
        : 'Twój obecny postęp zostanie zapisany na nowym koncie. Login jest tylko do logowania – w rankingu dalej widać nick.'
      : 'Postęp z konta zastąpi postęp zapisany na tym urządzeniu.');
  $('acGo').textContent = mode === 'reg' ? 'Załóż konto' : 'Zaloguj się';
  $('acPass').autocomplete = mode === 'reg' ? 'new-password' : 'current-password';
  $('acErr').textContent = '';
  $('acPass').value = '';
  $('acCancel').hidden = gateOn;
  $('acSw').hidden = !gateOn;
  $('acSw').textContent = mode === 'reg' ? 'Masz już konto? Zaloguj się' : 'Nie masz konta? Załóż je';
  $('m-acct').classList.toggle('gate', gateOn);
  $('m-acct').classList.add('on');
}
$('acSw').addEventListener('click', () => openAcct(acMode === 'reg' ? 'login' : 'reg'));
function gateDone() {
  lsSet(LOGF, '1');
  if (gateOn) {
    gateOn = false;
    $('m-acct').classList.remove('on', 'gate');
  }
}
function showGate(off) {
  gateOff = !!off;
  if (gateOn && $('m-acct').classList.contains('on')) {
    openAcct(acMode);
    return;
  }
  gateOn = true;
  openAcct('reg');
}
G.authReady = () => {
  if (G.login) gateDone();
  else showGate(false);
};
setTimeout(() => {
  if (G.login) return;
  let f = null;
  f = lsGet(LOGF);
  if (!G.uid && f) return;
  if (!G.uid) showGate(true);
}, 8000);
$('acCancel').addEventListener('click', () => $('m-acct').classList.remove('on'));
const AERR = {
  'auth/email-already-in-use': 'Ten login jest już zajęty.',
  'auth/invalid-credential': 'Zły login lub hasło.',
  'auth/wrong-password': 'Zły login lub hasło.',
  'auth/user-not-found': 'Nie ma takiego konta.',
  'auth/weak-password': 'Hasło musi mieć min. 6 znaków.',
  'auth/too-many-requests': 'Za dużo prób – spróbuj za chwilę.',
  'auth/network-request-failed': 'Brak internetu.',
  'auth/credential-already-in-use': 'To konto jest już połączone z innym urządzeniem – użyj „Zaloguj się”.',
  'auth/operation-not-allowed': 'Logowanie jest chwilowo wyłączone.',
};
$('acGo').addEventListener('click', () => {
  const l = $('acLogin').value.trim().toLowerCase(),
    p = $('acPass').value;
  if (!/^[a-z0-9_.-]{3,20}$/.test(l)) {
    $('acErr').textContent = 'Login: 3–20 znaków, litery, cyfry, _ . -';
    return;
  }
  if (p.length < 6) {
    $('acErr').textContent = 'Hasło musi mieć min. 6 znaków.';
    return;
  }
  if (!G.acct) {
    $('acErr').textContent = 'Brak połączenia z serwerem. Sprawdź internet.';
    return;
  }
  $('acGo').disabled = true;
  $('acErr').textContent = '';
  save();
  (acMode === 'reg' ? G.acct.register(l, p) : G.acct.login(l, p))
    .then(() => {
      gateDone();
      $('m-acct').classList.remove('on');
      toast(acMode === 'reg' ? '✅ Konto założone – postęp jest w chmurze' : '✅ Zalogowano – wczytano postęp z konta', 3000);
      renderAcct();
    })
    .catch((e) => {
      $('acErr').textContent = AERR[e && e.code] || 'Nie udało się: ' + ((e && e.code) || e);
    })
    .finally(() => {
      $('acGo').disabled = false;
    });
});
