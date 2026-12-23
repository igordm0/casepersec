// Ranking online, feed i wspólne konto – Firebase (Auth + Firestore)
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  EmailAuthProvider,
  linkWithCredential,
  signInWithEmailAndPassword,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  increment,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  runTransaction,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const G = window.G;
const app = initializeApp({
  apiKey: 'AIzaSyCrezC89iANZtEqAmB7LLGJpEHpl9Y8pwE',
  authDomain: 'casepersec2.firebaseapp.com',
  projectId: 'casepersec2',
  storageBucket: 'casepersec2.firebasestorage.app',
  messagingSenderId: '557273622962',
  appId: '1:557273622962:web:d67fc7648bfb95aae85cab',
});
const auth = getAuth(app),
  db = getFirestore(app);
const UPLOAD_MS = 20000,
  PUSH_MS = 110000;
const mail = (login) => `${login.toLowerCase()}@casepersec.app`;

let DEV = '';
try {
  DEV = localStorage.getItem('casepersec-dev') || '';
} catch (e) {
  G.report('odczyt id urządzenia', e);
}
if (!DEV) {
  DEV = Math.random().toString(36).slice(2, 10);
  try {
    localStorage.setItem('casepersec-dev', DEV);
  } catch (e) {
    G.report('zapis id urządzenia', e);
  }
}

/* ---- zapis w chmurze ---- */
let user = null,
  baseRev = 0, // ostatnia wersja, o której wiemy, że jest w chmurze
  unsubSave = null,
  pendingLogin = false;
const linked = () => user && !user.isAnonymous;

// Firestore wysyła zapisy w kolejności, więc starszy stan nie wyprzedzi nowszego. Nieudany zapis pójdzie jeszcze raz.
function upload(force) {
  if (!linked() || G.away) return Promise.resolve();
  const state = G.SS();
  if (!force && !(state.rev > baseRev)) return Promise.resolve();
  const rev = state.rev || Date.now(),
    prev = baseRev,
    data = JSON.stringify(state);
  if (data.length > 950000) {
    G.setSync('error', 'Zapis jest za duży dla konta. Sprzedaj część ekwipunku');
    return Promise.resolve();
  }
  baseRev = rev;
  G.setSync('sending');
  return setDoc(doc(db, 'saves2', user.uid), { data, rev, dev: DEV, updated: serverTimestamp() })
    .then(() => {
      G.setSync('ok');
      G.syncInfo();
    })
    .catch((e) => {
      if (baseRev === rev) baseRev = prev;
      G.setSync('error');
      G.netErr(e);
    });
}

function watchSave() {
  unsubSave && unsubSave();
  if (!linked()) return;
  let first = true;
  unsubSave = onSnapshot(
    doc(db, 'saves2', user.uid),
    (snap) => {
      const wasFirst = first;
      first = false;
      if (!snap.exists() || pendingLogin) return;
      const d = snap.data();
      if (d.dev === DEV) {
        if (wasFirst && G.SS().rev > d.rev) upload(true);
        G.setSync('ok');
        G.syncInfo();
        return;
      }
      if (wasFirst && !(d.rev > baseRev)) {
        upload(true);
        return;
      }
      let cloud;
      try {
        cloud = JSON.parse(d.data);
      } catch (e) {
        G.report('uszkodzony zapis w chmurze', e); // nie nadpisujemy dobrego stanu zepsutym
        return;
      }
      G.applyCloud(cloud);
      baseRev = d.rev;
      if (wasFirst) {
        G.syncInfo('☁️ Wczytano postęp z konta');
        upload(true);
      } else G.setAway(true); // inne urządzenie przejęło grę
    },
    G.netErr,
  );
}
setInterval(() => {
  if (document.visibilityState === 'visible' && navigator.onLine && G.active()) upload();
}, UPLOAD_MS);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') upload();
});
addEventListener('pagehide', () => upload());
addEventListener('online', () => upload());
G.claim = () => upload(true);
G.acct = {
  register: (login, pass) =>
    linkWithCredential(auth.currentUser, EmailAuthProvider.credential(mail(login), pass))
      .then((c) => {
        user = c.user;
        G.login = login;
        baseRev = 0;
        return upload(true);
      })
      .then(() => {
        watchSave();
        push(true);
      }),
  login: (login, pass) => {
    pendingLogin = true;
    return signInWithEmailAndPassword(auth, mail(login), pass)
      .then(async (c) => {
        user = c.user;
        G.uid = user.uid;
        G.login = login;
        const snap = await getDoc(doc(db, 'saves2', user.uid));
        if (snap.exists()) {
          const d = snap.data();
          G.applyCloud(JSON.parse(d.data));
          baseRev = d.rev;
        } else {
          baseRev = 0;
          await upload(true);
        }
        pendingLogin = false;
        watchSave();
        push(true);
        G.syncInfo();
      })
      .finally(() => {
        pendingLogin = false;
      });
  },
  logout: () =>
    upload()
      .then(() => signOut(auth))
      .then(() => G.wipe()),
};

/* ---- ranking i feed ---- */
let started = false,
  last = '',
  lastPush = 0;
function push(force) {
  const S = G.S();
  if (!S.nick || !G.uid || G.away) return;
  const worth = Math.round(G.worth() * 100) / 100,
    st = G.stats(),
    pub = G.pub ? G.pub() : {},
    key = [G.uid, S.nick, worth, S.opened, S.lvl, JSON.stringify({ ...st, play: 0, pt: 0 }), JSON.stringify(pub)].join('|');
  if (key === last && !force) return;
  if (!force && Date.now() - lastPush < PUSH_MS) return;
  last = key;
  lastPush = Date.now();
  setDoc(doc(db, 'players2', G.uid), {
    nick: S.nick,
    worth,
    opened: S.opened | 0,
    lvl: S.lvl | 0,
    best: S.best ? S.best.v : 0,
    bestName: S.best ? String(S.best.name).slice(0, 80) : '',
    st,
    ...pub,
    updated: serverTimestamp(),
  }).catch((e) => {
    last = '';
    G.netErr(e);
  });
}
// wszystko, co przychodzi od innych graczy, przechodzi przez G.clean, zanim trafi do widoku
const row = (d) => G.clean({ id: d.id, ...d.data() });
const listen = (name, field, count, fn) =>
  onSnapshot(query(collection(db, name), orderBy(field, 'desc'), limit(count)), (s) => fn(s.docs.map(row)), G.netErr);

onAuthStateChanged(auth, (u) => {
  let arid = null;
  try {
    arid = localStorage.getItem('casepersec-arid');
  } catch (e) {
    G.report('odczyt arid', e);
  }
  if (arid !== G.RID) {
    try {
      localStorage.setItem('casepersec-arid', G.RID);
    } catch (e) {
      G.report('zapis arid', e);
    }
    if (u && !u.isAnonymous) {
      signOut(auth).catch(G.netErr);
      return;
    }
  }
  if (!u) {
    signInAnonymously(auth).catch(G.netErr);
    return;
  }
  user = u;
  G.uid = u.uid;
  G.login = u.isAnonymous ? null : (u.email || '').split('@')[0];
  if (linked() && !pendingLogin) {
    baseRev = G.loadRev || 0;
    watchSave();
  }
  if (G.login) G.syncInfo();
  G.authReady && G.authReady();
  if (started) return;
  started = true;
  listen('players2', 'worth', 20, (l) => G.setRank(l));
  listen('feed2', 't', 15, (l) => G.setFeed(l));
  listen('cases2', 't', 40, (l) => G.setCustom && G.setCustom(l));
  listen('chat2', 't', 25, (l) => G.setChat && G.setChat(l));
  listen('flips2', 't', 20, (l) => G.setFlips && G.setFlips(l));
  listen('battles2', 't', 15, (l) => G.setBattles && G.setBattles(l));
  onSnapshot(
    collection(db, 'jack2'),
    (s) => G.setJack && G.setJack(Object.fromEntries(s.docs.map((d) => [d.id, G.clean(d.data())]))),
    G.netErr,
  );
  onSnapshot(doc(db, 'rou2', 'cur'), (s) => G.setRou && G.setRou(s.exists() ? G.clean(s.data()) : null), G.netErr);
  const nick = () => String(G.S().nick || '?').slice(0, 16);
  G.net = {
    push,
    // transakcja: fn(obecne dane|null) -> nowe dane | undefined (przerwij)
    tx: (col, id, fn) =>
      runTransaction(db, async (tr) => {
        const ref = doc(db, col + '2', id),
          s = await tr.get(ref),
          next = fn(s.exists() ? s.data() : null);
        if (next === undefined) throw new Error('abort');
        tr.set(ref, next);
        return next;
      }),
    add: (col, data) => addDoc(collection(db, col + '2'), { ...data, t: serverTimestamp() }).then((r) => r.id),
    createCase: (name, items) =>
      addDoc(collection(db, 'cases2'), {
        uid: G.uid,
        nick: nick(),
        name: String(name).slice(0, 30),
        items,
        opens: 0,
        t: serverTimestamp(),
      }),
    openCustom: (id, k) =>
      updateDoc(doc(db, 'cases2', id), { opens: increment(Math.max(1, Math.min(5, k | 0))) }).catch((e) =>
        G.report('licznik skrzynki gracza', e),
      ),
    delCase: (id) => deleteDoc(doc(db, 'cases2', id)),
    react: (id, k) => updateDoc(doc(db, 'feed2', id), { ['re.' + k]: increment(1) }),
    chat: (txt) =>
      addDoc(collection(db, 'chat2'), { uid: G.uid, nick: nick(), txt: String(txt).slice(0, 200), t: serverTimestamp() }),
    drop: (e) =>
      addDoc(collection(db, 'feed2'), {
        uid: G.uid,
        nick: String(e.nick).slice(0, 16),
        name: String(e.name).slice(0, 60),
        r: e.r | 0,
        v: Math.round(e.v * 100) / 100,
        t: serverTimestamp(),
      }).catch(G.netErr),
  };
  push(true);
  setInterval(() => {
    if (document.visibilityState === 'visible') push();
  }, 30000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') push();
  });
});
