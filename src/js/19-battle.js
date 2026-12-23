/* ===== skin battle – 2–4 graczy (lub boty) otwiera te same skrzynki, najwyższa suma zabiera wszystko ===== */
const BT_RD = 5500,
  BT_TTL = 30 * 60000;
let BTL = [],
  btViewId = null,
  btSel = [],
  btSize = 2,
  btInvU = null,
  btSeen = {},
  btKey = '';
const tms = (x) => (x && x.toMillis ? x.toMillis() : +x || 0);
const btCase = (n) => D.cases.find((c) => c.name === n && c.kind !== 'custom');
const btCases = () =>
  D.cases.filter((c) => c.kind !== 'custom' && unlocked(c)).sort((a, b) => a.price + keyOf(a) - (b.price + keyOf(b)));
const btPrice = (ns) =>
  r2(
    ns.reduce((a, n) => {
      const c = btCase(n);
      return a + (c ? c.price + keyOf(c) : 0);
    }, 0),
  );
function rollSeeded(cs, r) {
  let od;
  if (kindOf(cs) === 'case') {
    const o = ODDS.slice();
    if (!cs.rare.length) o[4] = 0;
    od = o.map((p, t) => ({ t, p })).filter((x) => x.p > 0);
  } else {
    const ts = [...new Set(cs.items.map((n) => D.skins[n].r))].sort((a, b) => RK(a) - RK(b)),
      w = ts.map((t, k) => Math.pow(0.2, k)),
      sm = w.reduce((a, c) => a + c, 0);
    od = ts.map((t, k) => ({ t, p: (w[k] / sm) * 100 }));
  }
  let x = r() * od.reduce((a, c) => a + c.p, 0),
    t = od[od.length - 1].t;
  for (const o of od) {
    x -= o.p;
    if (x < 0) {
      t = o.t;
      break;
    }
  }
  const pool = t === 4 ? cs.rare : cs.items.filter((n) => D.skins[n].r === t),
    list = pool.length ? pool : cs.items,
    n = list[Math.floor(r() * list.length)],
    sk = D.skins[n];
  let w = 'V',
    f = null;
  if (!isNW(n)) {
    f = sk.min + r() * (sk.max - sk.min);
    w = wearOf(f);
  }
  const it = { n, w, f, st: kindOf(cs) === 'case' && !!sk.st && r() < 0.1, r: sk.r };
  if (kindOf(cs) === 'souvenir' && sk.v) it.sv = true;
  return it;
}
function btRes(b) {
  if (b._r) return b._r;
  const out = b.slots.map((s, si) =>
    b.cases.map((cn, k) => {
      const cs = btCase(cn);
      return cs ? rollSeeded(cs, mb32(hs(b.seed + ':' + si + ':' + k))) : null;
    }),
  );
  const tot = out.map((col) => col.reduce((a, i) => a + (i ? priceOf(i) : 0), 0)),
    best = Math.max(...tot),
    ties = tot.map((v, i) => (v === best ? i : -1)).filter((i) => i >= 0);
  return (b._r = { out, tot, win: ties.length > 1 ? ties[Math.floor(mb32(hs(b.seed + ':tie'))() * ties.length)] : ties[0] });
}
const btEnd = (b) => tms(b.started) + b.cases.length * BT_RD + 600;
const btOpen = (b) => b.status === 'open' && NOW() - tms(b.t || NOW()) < BT_TTL;
const btIn = (b) => b.slots.some((s) => s && s.uid === G.uid);
const btStartSeen = {};
function btCheck() {
  if (!D) return;
  const now = NOW();
  S.bpaid = S.bpaid || {};
  S.bclaim = S.bclaim || {};
  let ch = false;
  for (const b of BTL) {
    if (S.bpaid[b.id] && (b.status === 'cancel' || (b.status === 'open' && !btOpen(b)))) {
      addMoney(S.bpaid[b.id]);
      toast(`↩️ Battle anulowany – zwrot ${fm(S.bpaid[b.id])}`, 3000);
      delete S.bpaid[b.id];
      ch = true;
    }
    if (b.status === 'run' && now >= btEnd(b) && btIn(b) && !S.bclaim[b.id]) {
      const R = btRes(b),
        mi = b.slots.findIndex((s) => s && s.uid === G.uid);
      S.bclaim[b.id] = NOW();
      delete S.bpaid[b.id];
      ch = true;
      S.st.btP = (S.st.btP || 0) + 1;
      if (R.win === mi) {
        const all0 = R.out
            .flat()
            .filter(Boolean)
            .map((i) => mkItem(i.n, i.f, i.st, i.sv))
            .sort((a, b) => priceOf(a) - priceOf(b)),
          P = all0.reduce((a, i) => a + priceOf(i), 0);
        let fee = 0;
        const all = [];
        for (const i of all0) {
          const pv = priceOf(i);
          if (fee + pv <= P * 0.1 && all0.length - all.length > 1) fee += pv;
          else all.push(i);
        }
        withSrc({ k: 'bt', p: 100 / b.size }, () => all.forEach((i) => addInv(i)));
        const v = all.reduce((a, i) => a + priceOf(i), 0);
        S.st.btW = (S.st.btW || 0) + 1;
        S.st.casOut = r2(S.st.casOut + v);
        mis('cwin');
        hist('⚔️', `Battle ${b.size}-os.: wygrana`, v - b.price);
        sfx('win');
        flashEl($('c-bt'), true);
        burst($('c-bt'), '#f0b93a', 40);
        msg(
          '⚔️',
          'Wygrałeś battle!',
          `Zabierasz ${all.length} dropów wartych ${fm(v)} (wkład ${fm(b.price)}, kasyno wzięło ${fm(fee)}).`,
        );
        if (v / b.price >= 3 && v >= 10) announce(`⚔️ Battle ×${(v / b.price).toFixed(1)} (${b.size}-os.)`, 3, v);
      } else {
        const w = b.slots[R.win];
        hist('⚔️', `Battle ${b.size}-os.: przegrana`, -b.price);
        sfx('lose');
        flashEl($('c-bt'), false);
        toast(`⚔️ Battle wygrał ${w.bot ? '🤖 ' : '⭐ '}${w.nick} (${fm(R.tot[R.win])})`, 3500);
        if (b.price >= 250) announce(`💀 Przegrał battle za ${fm(b.price)}`, 5, b.price);
      }
    }
    if (b.status === 'run' && btIn(b) && now < btEnd(b) - 1500 && !btStartSeen[b.id]) {
      btStartSeen[b.id] = 1;
      if (btViewId !== b.id) {
        if (pane === 'casino' && !document.querySelector('.modal.on')) {
          btViewId = b.id;
          btGoTab();
        } else {
          toast('⚔️ Twój battle startuje – dotknij, żeby oglądać', 6000);
          $('toast').onclick = () => {
            btViewId = b.id;
            btGoTab();
            $('toast').classList.remove('on');
          };
        }
      }
    }
    if (btOpen(b) && b.inv === G.uid && !btIn(b) && !btSeen[b.id]) {
      btSeen[b.id] = 1;
      if (!document.querySelector('.modal.on')) {
        $('chT').textContent = `${b.hostNick} wyzywa cię na battle!`;
        $('chD').textContent = `${b.cases.length} skrzyn. · ${b.size} graczy · wkład ${fm(b.price)}`;
        $('chYes').dataset.id = b.id;
        $('m-chal').classList.add('on');
      } else toast(`⚔️ ${b.hostNick} wyzywa cię na battle – zajrzyj do Kasyna`, 4000);
    }
  }
  const ks = Object.keys(S.bclaim);
  if (ks.length > 150)
    ks.sort((a, b) => S.bclaim[a] - S.bclaim[b])
      .slice(0, ks.length - 150)
      .forEach((k) => delete S.bclaim[k]);
  const inv = BTL.filter((b) => btOpen(b) && b.inv === G.uid && !btIn(b)).length;
  $('casDot').classList.toggle('on', inv > 0);
  if (ch) {
    save();
    renderTop();
  }
}
$('chNo').addEventListener('click', () => $('m-chal').classList.remove('on'));
$('chYes').addEventListener('click', () => {
  $('m-chal').classList.remove('on');
  const b = BTL.find((x) => x.id === $('chYes').dataset.id);
  if (b) {
    btJoin(b);
  }
});
const BT_LVL = 10;
function btJoin(b) {
  if (!G.net || !G.net.tx) {
    toast('Battle wymaga internetu');
    return;
  }
  if (S.lvl < BT_LVL) {
    toast(`Battle odblokujesz na poziomie ${BT_LVL}`, 3000);
    return;
  }
  {
    const lk = b.cases.map(btCase).filter((c) => c && !unlocked(c));
    if (lk.length) {
      toast(`Nie masz jeszcze odblokowanych skrzynek z tego battle (${lk[0].name}) – zdobądź wyższą rangę`, 3500);
      return;
    }
  }
  if (btIn(b)) {
    btViewId = b.id;
    btGoTab();
    return;
  }
  if (!btOpen(b)) {
    toast('Ten battle już się zaczął albo wygasł');
    return;
  }
  if (!pay(b.price)) {
    toast(`Wkład to ${fm(b.price)} – za mało kasy`);
    return;
  }
  renderTop();
  S.bpaid = S.bpaid || {};
  S.bpaid[b.id] = b.price;
  save();
  G.net
    .tx('battles', b.id, (cur) => {
      if (!cur || cur.status !== 'open' || cur.slots.some((s) => s && s.uid === G.uid)) return undefined;
      const sl = cur.slots.slice(),
        i = sl.findIndex((s) => !s);
      if (i < 0) return undefined;
      sl[i] = { uid: G.uid, nick: String(S.nick || '?').slice(0, 16), bot: false };
      const full = sl.every(Boolean);
      return { ...cur, slots: sl, status: full ? 'run' : 'open', started: full ? NOW() : 0 };
    })
    .then(() => {
      S.st.bets++;
      mis('cwin', 0);
      btViewId = b.id;
      btGoTab();
      toast('⚔️ Dołączyłeś do battle', 2200);
    })
    .catch((e) => {
      addMoney(b.price);
      delete S.bpaid[b.id];
      save();
      renderTop();
      toast(G.txMsg(e, 'Nie udało się dołączyć – ktoś był szybszy'), 3500);
    });
}
function btBots(b) {
  if (b.host !== G.uid || !btOpen(b)) return;
  G.net
    .tx('battles', b.id, (cur) => {
      if (!cur || cur.status !== 'open') return undefined;
      const used = new Set(cur.slots.filter(Boolean).map((s) => s.nick)),
        r = mb32(hs(cur.seed + ':bots')),
        names = BOTS.filter((n) => !used.has(n));
      const sl = cur.slots.map(
        (s) => s || { uid: 'bot', nick: names.splice(Math.floor(r() * names.length), 1)[0] || 'bot', bot: true },
      );
      return { ...cur, slots: sl, status: 'run', started: NOW() };
    })
    .catch((e) => toast(G.txMsg(e, 'Nie udało się wystartować'), 3500));
}
function btCancel(b) {
  if (b.host !== G.uid || b.status !== 'open') return;
  G.net
    .tx('battles', b.id, (cur) => (cur && cur.status === 'open' ? { ...cur, status: 'cancel' } : undefined))
    .then(() => {
      btViewId = null;
      btRender();
    })
    .catch(() => {});
}
function btGoTab() {
  if (pane !== 'casino') document.querySelector('#rail [data-p=casino]').click();
  const t = document.querySelector('[data-c=bt]');
  if (t && ctab !== 'bt') t.click();
  else btRender();
}
const slotH = (s, b, i, R) =>
  s
    ? `<span class="bslot${s.bot ? ' bot' : ' real'}${s.uid === G.uid ? ' me' : ''}${R && R.win === i && NOW() >= btEnd(b) ? ' win' : ''}">${s.bot ? '🤖' : '<b class="rtag">GRACZ</b>'} ${esc(s.nick)}${s.uid === G.uid ? ' (ty)' : ''}</span>`
    : '<span class="bslot empty">wolne miejsce</span>';
function btRender() {
  if (!D) return;
  const b = btViewId && BTL.find((x) => x.id === btViewId);
  if (b && b.status !== 'cancel') {
    $('btLobby').hidden = true;
    $('btView').hidden = false;
    btRenderView(b);
    return;
  }
  btViewId = null;
  $('btLobby').hidden = false;
  $('btView').hidden = true;
  btKey = '';
  const now = NOW(),
    list = BTL.filter((x) => btOpen(x) || (x.status === 'run' && now < btEnd(x) + 10 * 60000)).sort(
      (a, b) => (b.inv === G.uid) - (a.inv === G.uid) || btOpen(b) - btOpen(a),
    );
  $('btList').innerHTML = list.length
    ? list
        .map((x) => {
          const run = x.status === 'run',
            live = run && now < btEnd(x),
            R = run ? btRes(x) : null,
            ich = btOpen(x) && x.inv === G.uid && !btIn(x);
          return `<div class="btc${ich ? ' chal' : ''}${btIn(x) ? ' mine' : ''}"><div class="btcases">${x.cases
            .slice(0, 6)
            .map((n) => {
              const c = btCase(n);
              return c ? `<img src="${esc(IMG(c.img))}" alt="">` : '';
            })
            .join('')}${x.cases.length > 6 ? `<span>+${x.cases.length - 6}</span>` : ''}</div>
      <div class="btinfo">${ich ? '<b style="color:var(--gold)">⚔️ Wyzwanie dla ciebie!</b> ' : ''}<b>${x.cases.length} skrz. · ${fm(x.price)}</b> <span class="mute">od ${esc(x.hostNick)}${x.inv && !ich ? ' · wyzwanie dla ' + esc(x.invNick || '?') : ''}</span><div class="bslots">${x.slots.map((s, i) => slotH(s, x, i, R)).join('')}</div></div>
      <div class="btact">${btOpen(x) && !btIn(x) ? `<button class="btn" data-bj="${x.id}">Dołącz ${fm(x.price)}</button>` : ''}${btOpen(x) && x.host === G.uid ? `<button class="btn green" data-bb="${x.id}">🤖 Boty i start</button><button class="ghost" data-bc="${x.id}">Anuluj</button>` : ''}<button class="ghost" data-bv="${x.id}">${live ? '👁️ Oglądaj na żywo' : run ? 'Wyniki' : 'Podgląd'}</button></div></div>`;
        })
        .join('')
    : '<div class="empty">Brak otwartych battli – stwórz pierwszy! Możesz grać z botami albo wyzwać znajomego.</div>';
}
$('btList').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  const id = t.dataset.bj || t.dataset.bb || t.dataset.bc || t.dataset.bv,
    b = BTL.find((x) => x.id === id);
  if (!b) return;
  if (t.dataset.bj) btJoin(b);
  else if (t.dataset.bb) {
    btBots(b);
    btViewId = b.id;
    btRender();
  } else if (t.dataset.bc) btCancel(b);
  else {
    btViewId = b.id;
    btRender();
  }
});
function btRenderView(b) {
  const now = NOW(),
    run = b.status === 'run',
    N = b.cases.length,
    st = tms(b.started),
    k = run ? Math.min(N, Math.floor((now - st) / BT_RD)) : -1,
    done = run && now >= btEnd(b),
    R = run ? btRes(b) : null;
  const key = b.id + ':' + b.status + ':' + k + ':' + done + ':' + b.slots.map((s) => (s ? s.nick : '-')).join(',');
  if (key !== btKey) {
    btKey = key;
    const head = `<div class="row2" style="justify-content:space-between;margin-bottom:6px"><button class="ghost" id="btBack">← Lobby</button><b>${N} skrzyn. · wkład ${fm(b.price)} · pula ${fm(b.price * b.size)}</b>${b.status === 'open' && b.host === G.uid ? `<span><button class="btn green" id="btStart">Dopełnij botami i start</button> <button class="ghost" id="btCnc">Anuluj</button></span>` : ''}</div>
      <div class="btrounds">${b.cases
        .map((n, i) => {
          const c = btCase(n);
          return `<div class="${i === k && !done ? 'cur' : i < k || done ? 'past' : ''}"><img src="${esc(c ? IMG(c.img) : '')}" alt=""><small>${i + 1}</small></div>`;
        })
        .join('')}</div>`;
    const cols = b.slots
      .map((s, i) => {
        const items = R ? R.out[i].slice(0, done ? N : Math.max(0, k)) : [],
          tot = items.reduce((a, x) => a + (x ? priceOf(x) : 0), 0);
        return `<div class="bcol${R && done && R.win === i ? ' win' : ''}${s && s.uid === G.uid ? ' me' : ''}">${slotH(s, b, i, R)}<div class="btot">${fm(tot)}</div>${run && !done && k < N ? `<div class="roul btroul"><div class="strip" id="bts${i}"></div></div>` : ''}<div class="bitems">${items
          .slice()
          .reverse()
          .map((x) => (x ? tile(x, '', true) : ''))
          .join('')}</div></div>`;
      })
      .join('');
    const foot =
      b.status === 'open'
        ? `<p class="mute" style="text-align:center">Czekamy na graczy (${b.slots.filter(Boolean).length}/${b.size})…${b.host === G.uid ? ' Możesz dopełnić wolne miejsca botami.' : ''}</p>`
        : done
          ? `<div class="bwin">🏆 ${b.slots[R.win].bot ? '🤖 ' : '⭐ '}${esc(b.slots[R.win].nick)} wygrywa ${fm(R.out.flat().reduce((a, x) => a + (x ? priceOf(x) : 0), 0))}!</div>`
          : '';
    $('btView').innerHTML =
      head + `<div class="bcols" style="grid-template-columns:repeat(${b.size},minmax(0,1fr))">${cols}</div>` + foot;
    if (run && !done && k < N) {
      const cs = btCase(b.cases[k]),
        left = st + (k + 1) * BT_RD - now;
      b.slots.forEach((s, i) => {
        const el = $('bts' + i);
        if (!el || !cs) return;
        const win = R.out[i][k];
        el.innerHTML = Array.from({ length: 34 }, (_, j) => tile(j === 28 ? win : roll(cs), '', false)).join('');
        spinStrip(el, 0, 28, Math.max(600, Math.min(4300, left - 900)), () => {});
      });
    }
  }
}
$('btView').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  const b = BTL.find((x) => x.id === btViewId);
  if (t.id === 'btBack') {
    btViewId = null;
    btRender();
  } else if (t.id === 'btStart' && b) btBots(b);
  else if (t.id === 'btCnc' && b) btCancel(b);
});
every(500, () => {
  if (!D) return;
  btCheck();
  if (pane === 'casino' && ctab === 'bt') {
    btViewId ? btRender() : null;
  }
});
// tworzenie
function btPickRender() {
  const cs = btCases();
  $('btPick').innerHTML = cs
    .map(
      (c) =>
        `<button data-bn="${esc(c.name)}"><img src="${esc(IMG(c.img))}" alt="" loading="lazy"><span>${esc(c.name)}</span><b>${fm(c.price + keyOf(c))}</b></button>`,
    )
    .join('');
  $('btSelL').innerHTML = btSel.length
    ? btSel
        .map((n, i) => {
          const c = btCase(n);
          return `<button data-bd="${i}" title="Usuń"><img src="${esc(c ? IMG(c.img) : '')}" alt=""><small>${i + 1}. ${esc(n)}</small></button>`;
        })
        .join('')
    : '<p class="mute">Dotknij skrzynki po lewej, żeby dodać rundę (maks. 10).</p>';
  document.querySelectorAll('#btSize button').forEach((x) => x.classList.toggle('on', +x.dataset.s === btSize));
  const pr = btPrice(btSel);
  $('btSum').innerHTML = btSel.length
    ? `Wkład każdego gracza: <b style="font-size:18px">${fm(pr)}</b><br>Pula: ${fm(pr * btSize)} · wygrywa najwyższa suma dropów`
    : '';
  $('btGo').textContent = btSel.length ? `Stwórz za ${fm(pr)}` : 'Stwórz';
}
function btNew(inv) {
  if (!D) return;
  if (S.lvl < BT_LVL) {
    toast(`Battle odblokujesz na poziomie ${BT_LVL} (${RANKS[rankI(BT_LVL)][0]})`, 3000);
    return;
  }
  if (!G.net || !G.net.add) {
    toast('Battle wymaga internetu');
    return;
  }
  btSel = [];
  btSize = 2;
  btInvU = inv || null;
  const ps = (G.rank || []).filter((p) => p.id !== G.uid);
  $('btInvSel').innerHTML =
    '<option value="">— nikogo, otwarty battle —</option>' +
    ps.map((p) => `<option value="${esc(p.id)}"${p.id === btInvU ? ' selected' : ''}>${esc(p.nick)}</option>`).join('');
  btPickRender();
  $('m-bt').classList.add('on');
}
$('btNew').addEventListener('click', () => btNew());
$('btPick').addEventListener('click', (e) => {
  const b = e.target.closest('[data-bn]');
  if (!b) return;
  if (btSel.length >= 10) {
    toast('Maksymalnie 10 rund');
    return;
  }
  btSel.push(b.dataset.bn);
  btPickRender();
});
$('btSelL').addEventListener('click', (e) => {
  const b = e.target.closest('[data-bd]');
  if (!b) return;
  btSel.splice(+b.dataset.bd, 1);
  btPickRender();
});
$('btSize').addEventListener('click', (e) => {
  const b = e.target.closest('[data-s]');
  if (!b) return;
  btSize = +b.dataset.s;
  btPickRender();
});
$('btX').addEventListener('click', () => $('m-bt').classList.remove('on'));
$('btGo').addEventListener('click', () => {
  if (!btSel.length) {
    toast('Dodaj co najmniej jedną skrzynkę');
    return;
  }
  const pr = btPrice(btSel);
  if (!pay(pr)) {
    toast(`Wkład to ${fm(pr)} – za mało kasy`);
    return;
  }
  renderTop();
  const iv = $('btInvSel').value || null,
    ivp = (G.rank || []).find((p) => p.id === iv);
  $('btGo').disabled = true;
  G.net
    .add('battles', {
      host: G.uid,
      hostNick: String(S.nick || '?').slice(0, 16),
      cases: btSel.slice(),
      size: btSize,
      slots: [{ uid: G.uid, nick: String(S.nick || '?').slice(0, 16), bot: false }, ...Array(btSize - 1).fill(null)],
      status: 'open',
      seed: Math.floor(Math.random() * 2e9),
      price: pr,
      inv: iv,
      invNick: ivp ? String(ivp.nick).slice(0, 16) : null,
      started: 0,
    })
    .then((id) => {
      S.bpaid = S.bpaid || {};
      S.bpaid[id] = pr;
      S.st.bets++;
      save();
      $('m-bt').classList.remove('on');
      btViewId = id;
      btGoTab();
      toast(iv ? `⚔️ Wyzwanie wysłane do ${ivp ? ivp.nick : 'gracza'}` : '⚔️ Battle utworzony – czekamy na graczy', 3000);
    })
    .catch((e) => {
      addMoney(pr);
      save();
      renderTop();
      toast(G.txMsg(e, 'Nie udało się utworzyć battle: ' + ((e && e.code) || e)), 3500);
    })
    .finally(() => {
      $('btGo').disabled = false;
    });
});
