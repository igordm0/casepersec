/* ===== kopia zapasowa ===== */
const exportCode = () => 'CPS1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function saveInfo() {
  $('saveInfo').textContent =
    `Gra zapisuje się sama co kilka sekund i po każdej akcji${lastSave ? ` (ostatnio ${new Date(lastSave).toLocaleTimeString('pl-PL')})` : ''}. Raz na jakiś czas skopiuj kod zapisu i wklej go np. sobie na Discordzie – uratuje postęp, gdyby iPhone wyczyścił dane albo przy zmianie telefonu.`;
}
$('bkCopy').addEventListener('click', () => {
  save();
  const c = exportCode();
  const done = () => toast('📋 Kod zapisu skopiowany');
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(c).then(done, () => {
      $('bkIn').hidden = false;
      $('bkIn').value = c;
      $('bkIn').select();
      toast('Zaznacz i skopiuj kod z pola');
    });
  else {
    $('bkIn').hidden = false;
    $('bkIn').value = c;
    $('bkIn').select();
  }
});
$('bkLoad').addEventListener('click', () => {
  const inp = $('bkIn');
  if (inp.hidden || !inp.value.trim().startsWith('CPS1:')) {
    inp.hidden = false;
    inp.value = '';
    inp.focus();
    toast('Wklej kod i dotknij „Wczytaj kod” jeszcze raz');
    return;
  }
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(inp.value.trim().slice(5)))));
    if (typeof o.money !== 'number' || !Array.isArray(o.inv)) throw 0;
    if (!o.sig || o.sig !== sigOf(o)) {
      flag('zmodyfikowany kod zapisu');
      toast('🚨 Ten kod został zmieniony ręcznie – odrzucony', 3500);
      return;
    }
    o.rev = Date.now();
    o.rid = RESET_ID;
    o.sig = sigOf(o);
    wiping = true; // bez tego autozapis przed przeładowaniem nadpisałby wczytany postęp
    localStorage.setItem(BAK, JSON.stringify(S));
    localStorage.setItem(KEY, JSON.stringify(o));
    toast('✅ Wczytano zapis – uruchamiam ponownie');
    setTimeout(() => location.reload(), 800);
  } catch (e) {
    toast('Ten kod jest nieprawidłowy');
  }
});

/* przywracanie kopii: raz na dobę, żeby nie służyło do cofania przegranych */
const RESTORE_GAP = 864e5;
function renderBackups() {
  const list = backupList(),
    wait = (S.rst || 0) + RESTORE_GAP - Date.now();
  $('bkList').innerHTML = list.length
    ? list
        .map((b, i) => {
          const d = new Date(b.t);
          return `<div class="lrow"><span>${d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}<small>${fm(b.money)} · poziom ${b.lvl | 0} · ${nf(b.opened)} skrzynek${b.why ? ' · ' + esc(b.why) : ''}</small></span><button class="ghost sm" data-rst="${i}" ${wait > 0 ? 'disabled' : ''}>Przywróć</button></div>`;
        })
        .join('')
    : '<div class="empty">Pierwsza kopia zrobi się sama po minucie gry.</div>';
  $('bkNote').textContent =
    wait > 0
      ? `Kolejne przywrócenie za ${Math.ceil(wait / 36e5)} h.`
      : 'Gra robi kopie sama co 6 godzin i przed wczytaniem postępu z innego urządzenia.';
}
let rstArm = -1;
$('bkList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-rst]');
  if (!b) return;
  const i = +b.dataset.rst,
    entry = backupList()[i];
  if (!entry) return renderBackups();
  if (rstArm !== i) {
    rstArm = i;
    b.textContent = 'Na pewno?';
    setTimeout(() => {
      rstArm = -1;
      renderBackups();
    }, 4000);
    return;
  }
  try {
    const o = JSON.parse(entry.data);
    if (o.rid !== RESET_ID || o.sig !== sigOf(o)) throw new Error('kopia jest uszkodzona');
    backup('przed przywróceniem kopii');
    Object.assign(o, { rev: Date.now(), last: Date.now(), rst: Date.now(), pend: null });
    o.sig = sigOf(o);
    wiping = true; // stan z pamięci nie może już nadpisać przywróconego
    localStorage.setItem(KEY, JSON.stringify(o));
    location.reload();
  } catch (x) {
    wiping = false;
    report('przywracanie kopii', x);
    toast('Nie udało się przywrócić tej kopii');
  }
});
$('logCopy').addEventListener('click', () => {
  const text = [
    `CASEperSEC ${VERSION}`,
    navigator.userAgent,
    `okno ${innerWidth}×${innerHeight}, sieć ${navigator.onLine ? 'jest' : 'brak'}, konto ${G.login ? 'tak' : 'nie'}`,
    ...errLog.map((x) => `${new Date(x.t).toISOString()} [${x.v}] ×${x.n} ${x.m}`),
  ].join('\n');
  const ok = () => toast(errLog.length ? `Skopiowano raport (${errLog.length})` : 'Brak błędów, skopiowano dane urządzenia');
  if (navigator.clipboard?.writeText)
    navigator.clipboard.writeText(text).then(ok, () => toast('Przeglądarka nie pozwala kopiować'));
  else toast('Przeglądarka nie pozwala kopiować');
});
