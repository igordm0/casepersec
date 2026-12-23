/* ===== czat ===== */
let rTab = 'feed',
  CHAT = [],
  chatSeen = 0,
  chatLast = 0;
chatSeen = +lsGet('casepersec-chs') || 0;
const chMs = (m) => (m.t && m.t.toMillis ? m.t.toMillis() : m.at || Date.now());
G.setChat = (l) => {
  const prevTop = CHAT[0] && chMs(CHAT[0]);
  CHAT = l;
  const top = l[0] && chMs(l[0]);
  if (prevTop && top > prevTop && l[0].uid !== G.uid) sfx('msg');
  renderChat();
};
function renderChat() {
  const open = pane === 'rank' && rTab === 'chat';
  if (open && CHAT[0]) {
    chatSeen = chMs(CHAT[0]);
    lsSet('casepersec-chs', chatSeen);
  }
  const unread = CHAT.filter((m) => m.uid !== G.uid && chMs(m) > chatSeen).length;
  $('chatDot').classList.toggle('on', unread > 0);
  $('chatTabN').textContent = unread ? ` (${unread})` : '';
  if (!open) return;
  const box = $('chatList'),
    atBot = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
  box.innerHTML = CHAT.length
    ? CHAT.slice()
        .reverse()
        .map(
          (m) =>
            `<div class="cm${m.uid === G.uid ? ' me' : ''}"><b>${esc(m.nick)}</b><span>${esc(m.txt)}</span><small>${new Date(chMs(m)).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}</small></div>`,
        )
        .join('')
    : '<p class="mute">Nikt jeszcze nic nie napisał – zacznij!</p>';
  if (atBot || !box.dataset.init) {
    box.scrollTop = box.scrollHeight;
    box.dataset.init = 1;
  }
}
function chatSend() {
  const v = $('chatIn').value.trim().slice(0, 200);
  if (!v) return;
  if (!S.nick) {
    toast('Najpierw ustaw nick');
    return;
  }
  if (Date.now() - chatLast < 2500) {
    toast('Wolniej 🙂', 1000);
    return;
  }
  if (!G.net || !G.net.chat) {
    toast('Czat wymaga internetu');
    return;
  }
  chatLast = Date.now();
  $('chatIn').value = '';
  G.net.chat(v).catch((x) => {
    $('chatIn').value = v;
    toast(G.txMsg(x, 'Nie udało się wysłać'), 2500);
  });
}
$('chatGo').addEventListener('click', chatSend);
$('chatIn').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    chatSend();
  }
});
$('rTabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-rt]');
  if (!b) return;
  rTab = b.dataset.rt;
  document.querySelectorAll('#rTabs [data-rt]').forEach((x) => x.classList.toggle('on', x === b));
  $('feedBox').hidden = rTab !== 'feed';
  $('chatBox').hidden = rTab !== 'chat';
  renderChat();
});
