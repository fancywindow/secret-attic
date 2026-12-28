// ===================== Practice timer, free choice, Epic Quests, grown-ups =====================

// ---------------- Drum practice ----------------
function practicedToday() { return !!save.practiceDays[todayKey()]; }
// milliseconds left on today's timer; 0 when it has rung; null when no timer is running
function practiceLeft() {
  const p = save.practice;
  if (!p || p.date !== todayKey()) return null;
  const el = Date.now() - p.start;
  if (el < 0 || el > 3 * 3600e3) return null;
  return Math.max(0, PRACTICE_MIN * 60e3 - el);
}
function startPractice() { save.practice = { start: Date.now(), date: todayKey() }; save.lastStarted = 'music'; persist(); updateHud(true); }
function stopPractice() { save.practice = null; persist(); updateHud(); }
const mmss = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
// the timer counts by the clock, so it keeps going while she is off playing (even if the iPad sleeps)
setInterval(() => {
  const p = save.practice;
  if (!p || p.rang || practiceLeft() !== 0) return;
  p.rang = true; persist();
  AU.sfx('chime');
  updateHud(true);
  if (Modal.open && $('.card.practice')) Modal.close('again');
}, 1000);
// returns 'timer' (ten minutes done), 'started', 'said', 'lesson', 'free' or null
async function openPracticeCard() {
  for (;;) {
    const r = await practiceCardOnce();
    if (r === 'start') { startPractice(); return 'started'; }
    if (r === 'stop') { stopPractice(); continue; }
    if (r !== 'again') return r;
  }
}
function practiceCardOnce() {
  const done = practicedToday(), left = done ? null : practiceLeft();
  const kids = [h('div', { class: 'qkicker' }, pixImg(ICONS.e_drum, 0.5), done ? 'Done for today ✓' : 'From the music stand'), h('h2', {}, PRACTICE.title)];
  const btn = (cls, text, val, sfx = 'tap') => { const b = h('button', { class: cls, type: 'button' }, text); b.addEventListener('click', () => { AU.sfx(sfx); Modal.close(val); }); return b; };
  const freeBtn = () => (daily().free.music ? null : btn('ghost2', '✎ I made other music on my own!', 'free'));
  let iv = null;
  if (done) {
    const n = Object.keys(save.practiceDays).length;
    kids.push(h('p', { class: 'qlead' }, 'You practiced today! The music stand is resting. New practice tomorrow.'),
      h('p', { class: 'wipline' }, `${n} practice ${n === 1 ? 'day' : 'days'} so far. `, '★'.repeat(Math.min(n, 10))),
      freeBtn(), btn('ghostbtn', 'Close', null));
  } else if (left === null) {
    const icons = [ICONS.e_drum, ICONS.e_timer, ICONS.e_note];
    kids.push(h('p', { class: 'qlead' }, PRACTICE.lead),
      h('ol', { class: 'qsteps' }, PRACTICE.steps.map((t, i) => h('li', {}, pixImg(icons[i], 1), h('span', {}, t)))),
      btn('big pbig', 'Start the timer!', 'start', 'chime'),
      h('div', { class: 'prow2' }, btn('ghost2', 'I already practiced today', 'said'), btn('ghost2', 'I had my drum lesson today', 'lesson')),
      freeBtn(), btn('ghostbtn', 'Later', null));
  } else if (left > 0) {
    const clock = h('div', { class: 'pclock' }, mmss(left)), bar = h('i', {});
    const tick = () => { const l = practiceLeft(); if (l === null) return; clock.textContent = mmss(l); bar.style.width = `${100 - (l / (PRACTICE_MIN * 60e3)) * 100}%`; };
    tick(); iv = setInterval(tick, 500);
    kids.push(clock, h('div', { class: 'pbar' }, bar),
      h('p', { class: 'goline' }, 'Go play your drums! The timer keeps counting, even if you close the game.'),
      btn('big', 'OK! Going to play!', null, 'chime'), btn('ghostbtn', 'Stop the timer', 'stop'));
  } else {
    kids.push(h('div', { class: 'pclock ring' }, 'Ding!'), h('p', { class: 'qlead' }, `${PRACTICE_MIN} minutes! Did you play the whole time?`),
      btn('big pbig', 'I practiced!', 'timer', 'chime'), btn('ghostbtn', 'Not really. Start over.', 'stop'));
  }
  return Modal.show(card('progress practice', ...kids), 'dim').then((r) => { if (iv) clearInterval(iv); return r; });
}

// ---------------- Free choice: "I did something on my own" ----------------
// One a day in each room. She has to type what she did, and it shows up on the grown-ups' page.
let BOARD_QUIET = false;
function boardQuiet() { const q = BOARD_QUIET; BOARD_QUIET = false; return q; }
function openFreeCard(kind) {
  const F = FREE[kind], host = SPEAKERS[HOST_OF[ROOM_OF[kind] || 'music']].name;
  const ta = h('textarea', { class: 'tin', rows: '2', maxlength: '70', placeholder: F.hint, autocapitalize: 'sentences', autocomplete: 'off', spellcheck: 'false', 'aria-label': F.q });
  const ok = h('button', { class: 'big', type: 'button', disabled: '' }, `Tell ${kind === 'read' ? 'Greg' : host}!`);
  const no = h('button', { class: 'ghostbtn', type: 'button' }, 'Never mind');
  const val = () => ta.value.replace(/\s+/g, ' ').trim();
  ta.addEventListener('input', () => { if (val().replace(/[^A-Za-z0-9]/g, '').length >= 3) ok.removeAttribute('disabled'); else ok.setAttribute('disabled', ''); });
  ok.addEventListener('click', () => { if (ok.hasAttribute('disabled')) return; AU.sfx('sparkle'); ta.blur(); Modal.close(val()); });
  no.addEventListener('click', () => { AU.sfx('tap'); ta.blur(); Modal.close(null); });
  const node = card('free ' + kind, h('div', { class: 'qkicker' }, pixImg(ICONS[F.icon] || ICONS.e_star, 0.5), 'My own idea'), h('h2', {}, F.title),
    h('p', { class: 'qlead' }, F.q), ta, h('p', { class: 'qaside' }, '(Type it with the keyboard. One a day in each room.)'), h('div', { class: 'qbtns' }, ok, no));
  return Modal.show(node, 'dim');
}
async function freeChoice(kind) {
  const text = await openFreeCard(kind);
  if (!text) return false;
  daily().free[kind] = text;
  logDone('free:' + kind, text);
  save.counts.free = (save.counts.free || 0) + 1;
  persist();
  const host = scene.host || HOST_OF[scene.room] || 'greg', A = scene[host];
  if (A) { A.expr = 'star'; A.jump(110); }
  AU.sfx('cheer');
  zoe.mode = 'cheer';
  await say(host, `"${text}"`);
  zoe.mode = 'front';
  if (A) A.expr = 'happy';
  for (const l of FREE[kind].after) await say(host, l);
  scene.lastSize = null;
  if (scene.reward) await scene.reward();
  return true;
}

// ---------------- Epic Quests ----------------
// A grown-up sets one up (title, how many chapters or days, and a real-world prize).
// save.epic = { id, kind, title, prize, picon, total, n, days, startedAt, state: 'active' | 'won', seen, log: [] }
function epicDaysLeft(e) { return e.days ? Math.ceil((e.startedAt + e.days * 86400e3 - qaNow().getTime()) / 86400e3) : null; }
function epicStepUp(e) {
  e.n = Math.min(e.total, e.n + 1); e.log.push(todayKey());
  logDone('epic', `${e.title}: ${EPIC_KINDS[e.kind].word} ${e.n} of ${e.total}`);
  persist();
}
// drum-practice Epic Quests fill in by themselves: one star per practice day
function epicAuto(kind) {
  const e = save.epic;
  if (!e || e.state !== 'active' || e.kind !== kind || e.n >= e.total || e.log.includes(todayKey())) return false;
  epicStepUp(e);
  return true;
}
function epicStars(e) {
  const row = h('div', { class: 'estars' + (e.total > 20 ? ' many' : '') });
  for (let i = 0; i < e.total; i++) row.append(h('i', { class: i < e.n ? 'on' : '' }, '★'));
  return row;
}
function prizeRow(e) { return h('div', { class: 'eprize' }, pixImg(ICONS[e.picon] || ICONS.e_trophy, 1.2), h('span', {}, h('small', {}, 'The prize'), h('b', {}, e.prize))); }
async function openEpic() {
  const e = save.epic;
  if (!e) return openTrophyCard();
  if (e.state === 'won') return openTicketCard();
  for (;;) {
    const r = await epicCardOnce(e);
    if (r === 'step') { epicStepUp(e); AU.sfx('sparkle'); if (e.n >= e.total) return epicFinish(); continue; }
    if (r === 'undo') { e.n = Math.max(0, e.n - 1); e.log.pop(); logDone('epic', `${e.title}: took one back (${e.n} of ${e.total})`); persist(); continue; }
    if (r === 'finish') return epicFinish();
    return;
  }
}
function epicCardOnce(e) {
  const K = EPIC_KINDS[e.kind], fresh = !e.seen, left = epicDaysLeft(e);
  e.seen = true; persist(); updateHud();
  const btn = (cls, text, val) => { const b = h('button', { class: cls, type: 'button' }, text); b.addEventListener('click', () => { AU.sfx('tap'); Modal.close(val); }); return b; };
  const GREG = ['Greg is on the edge of his seat. Greg does not have a seat.', 'The Sparkees are counting on their fingers. They do not have fingers. They are trying anyway.', 'Every star makes the whole treehouse hum.', 'Greg made a chart. The chart is just a drawing of you, winning.'];
  const time = left === null ? null : left > 1 ? `${left} days left` : left === 1 ? 'Last day!' : 'Time is up, but the Sparkees are still cheering. Finish when you can!';
  const kids = [h('div', { class: 'qkicker' }, pixImg(ICONS.e_trophy, 0.5), fresh ? 'A new Epic Quest!' : 'Epic Quest'), h('h2', {}, e.title), prizeRow(e), epicStars(e),
    h('p', { class: 'ecount' }, `${e.n} of ${e.total} ${K.word}${e.total === 1 ? '' : 's'}`, time ? h('span', {}, ' · ' + time) : null),
    h('p', { class: 'qaside' }, e.kind === 'drum' ? '(Practice in the Music Room. Every practice day lights a star.)' : `(${GREG[e.n % GREG.length]})`)];
  if (e.n >= e.total) kids.push(btn('big pbig', 'Tell Greg! I finished!', 'finish'));
  else if (K.button) kids.push(btn('big pbig', K.button, 'step'));
  const foot = h('div', { class: 'qbtns' });
  if (K.button && e.n > 0 && e.n < e.total) foot.append(btn('ghost2', 'Oops, take one back', 'undo'));
  foot.append(btn('ghostbtn', 'Close', null));
  kids.push(foot);
  if (fresh) AU.sfx('chime');
  return Modal.show(card('epic', ...kids), 'dim');
}
async function epicFinish() {
  const e = save.epic;
  if (!e || e.state !== 'active') return;
  await cut(async () => {
    AU.sfx('cheer'); zoe.mode = 'cheer';
    burst(zoe.x, zoe.y - 20, 30, { speed: 60, c: '#FFD84A', up: 30, life: 1.2, extra: { layer: 'front' } });
    await say('greg', 'WAIT. Wait wait wait.');
    await say('greg', `Did you finish the WHOLE Epic Quest? "${e.title}"? All of it?`);
    if (e.kind === 'book') {
      await say('greg', 'Greg needs to hear about the whole book. The beginning, the middle, AND the end. Say it out loud!');
      await ask('greg', 'Take your time. Greg is listening with both ears and one mustache.', ['The End! I told you the whole thing.']);
      e.feel = await openFeelingPicker(READ_FEELS, 'How did the book make you feel?');
      await say('greg', 'A whole chapter book. Every single chapter. Do you know how big that is? It is BOOK-sized.');
    } else if (e.kind === 'drum') {
      await say('greg', `${e.total} days of practice! Bonk is playing a drum roll so long he might never stop.`);
    } else {
      await ask('greg', 'Tell Greg how you did it. Out loud!', ['I told you everything!']);
    }
    zoe.mode = 'front';
    e.state = 'won'; e.wonAt = Date.now();
    logDone('epic', `FINISHED: ${e.title}. Prize owed: ${e.prize}`);
    persist(); updateHud(true);
    AU.sfx('fwoomp'); FX.flashColor = '#FFE9A8'; tween(900, (k) => { FX.flash = 0.6 * (1 - k); });
    await say('greg', 'An Epic Quest gets an EPIC prize. Not a pretend one. A real one. From the human world.');
    await say('greg', 'Here is your golden ticket. Show it to a grown-up!');
  });
  return openTicketCard();
}
// the prize is waiting: show a grown-up, who presses and holds to mark it given
function openTicketCard() {
  const e = save.epic;
  const fill = h('i', {}), hold = h('button', { class: 'holdbtn', type: 'button' }, fill, h('span', {}, 'Grown-ups: press and hold when the prize is given'));
  const close = h('button', { class: 'ghostbtn', type: 'button' }, 'Close');
  let t0 = 0, raf = 0;
  const stop = () => { cancelAnimationFrame(raf); t0 = 0; fill.style.width = '0%'; };
  const step = () => { const k = (performance.now() - t0) / 1600; fill.style.width = `${Math.min(100, k * 100)}%`; if (k >= 1) { stop(); Modal.close('given'); } else raf = requestAnimationFrame(step); };
  hold.addEventListener('pointerdown', (ev) => { ev.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(step); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) hold.addEventListener(ev, stop);
  close.addEventListener('click', () => { AU.sfx('tap'); stop(); Modal.close(null); });
  const node = card('epic ticket', h('div', { class: 'qkicker' }, pixImg(ICONS.e_ticket, 0.5), 'Golden ticket'), h('h2', {}, e.prize + '!'),
    h('div', { class: 'tbig' }, pixImg(ICONS[e.picon] || ICONS.e_trophy, 2.4)),
    h('p', { class: 'qlead' }, `You finished an Epic Quest: ${e.title}`), h('p', { class: 'goline' }, 'Show this ticket to a grown-up!'), hold, close);
  return Modal.show(node, 'dim').then(async (r) => {
    if (r !== 'given') return;
    epicGiven();
    AU.sfx('cheer');
    await cut(async () => { await say('greg', 'A real prize, in the real world! Greg would like to hear all about it. Especially if there are leftovers.'); });
  });
}
function epicGiven() {
  const e = save.epic; if (!e) return;
  save.epicDone.push({ title: e.title, prize: e.prize, picon: e.picon, total: e.total, startedAt: e.startedAt, wonAt: e.wonAt, givenAt: Date.now() });
  logDone('epic', `Prize given: ${e.prize}`);
  save.epic = null; persist(); updateHud();
}
function openTrophyCard() {
  const list = h('ul', { class: 'elist' }, save.epicDone.slice().reverse().map((d) => h('li', {}, pixImg(ICONS[d.picon] || ICONS.e_trophy, 0.8), h('span', {}, h('b', {}, d.title), h('small', {}, d.prize)))));
  const x = h('button', { class: 'ghostbtn', type: 'button' }, 'Close');
  x.addEventListener('click', () => { AU.sfx('tap'); Modal.close(null); });
  return Modal.show(card('epic', h('div', { class: 'qkicker' }, pixImg(ICONS.e_trophy, 0.5), 'Epic Quests'), h('h2', {}, `You have finished ${save.epicDone.length}!`), list,
    h('p', { class: 'qaside' }, '(No Epic Quest right now. Epic Quests come from grown-ups. Go ask one!)'), x), 'dim');
}

// ---------------- News when the game opens ----------------
// the Music Room opening, or a new Epic Quest from a grown-up. Returns true if it took over.
async function maybeNews() {
  if (save.stage !== 'done') return false;
  if (!save.flags.musicNews) {
    save.flags.musicNews = true; persist();
    if (scene.room === 'music') return false;
    AU.sfx('kick'); await sleep(280); AU.sfx('kick'); await sleep(140); AU.sfx('snare');
    await narrate('BOOM. Boom-boom. CRACK.', 'What was that? It sounded like... drumming. Very bad drumming.', "A new room just showed up on Greg's Magic Map: the Music Room!");
    const c = await ask('n', 'Go and see?', ['Yes! Go!', 'Later']);
    if (c === 0) { await fadeOut(400); goScene('music', { arrive: true }); return true; }
  }
  if (save.epic && save.epic.state === 'active' && !save.epic.seen) {
    await say('n', 'A golden scroll floats down from the ceiling. It has your name on it.');
    await openEpic();
  }
  return false;
}

// ---------------- Grown-ups ----------------
let GATE_OK = false;
// a speed bump, not a lock: a times-table question before the Epic Quest page
function openGate() {
  if (GATE_OK) return Promise.resolve(true);
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  const inp = h('input', { class: 'tin num', type: 'text', inputmode: 'numeric', maxlength: '3', autocomplete: 'off', 'aria-label': 'Answer' });
  const ok = h('button', { class: 'big', type: 'button' }, 'OK'), no = h('button', { class: 'ghostbtn', type: 'button' }, 'Back');
  const msg = h('p', { class: 'gmsg' });
  const go = () => { if (parseInt(inp.value, 10) === a * b) { GATE_OK = true; inp.blur(); Modal.close(true); } else { msg.textContent = 'Not quite. Try again.'; inp.value = ''; } };
  ok.addEventListener('click', go); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  no.addEventListener('click', () => { inp.blur(); Modal.close(false); });
  return Modal.show(card('grownups gate', h('div', { class: 'qkicker' }, 'For grown-ups'), h('h2', {}, `What is ${a} × ${b}?`), h('div', { class: 'gbtns' }, inp, ok, no), msg), 'dim');
}
const fmtDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
const fmtStamp = (ms) => new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
async function openGrownMenu() {
  $('#title').hidden = true;
  for (;;) {
    const who = save.name && save.name !== 'Visitor' ? save.name : 'your kid';
    const e = save.epic;
    const btn = (text, sub, val) => { const b = h('button', { class: 'gitem', type: 'button' }, h('b', {}, text), h('span', {}, sub)); b.addEventListener('click', () => { AU.sfx('tap'); Modal.close(val); }); return b; };
    const close = h('button', { class: 'ghostbtn', type: 'button' }, 'Done');
    close.addEventListener('click', () => { AU.sfx('tap'); Modal.close(null); });
    const epicSub = !e ? 'A big challenge with a real-world prize. None running.' : e.state === 'won' ? `FINISHED: ${e.title}. Prize owed: ${e.prize}` : `${e.title}: ${e.n} of ${e.total}`;
    const r = await Modal.show(card('grownups',
      h('div', { class: 'qkicker' }, 'For grown-ups'), h('h2', {}, 'The Secret Attic'),
      btn('Epic Quest', epicSub, 'epic'),
      btn(`What has ${who} been doing?`, 'Quests, drum practice, and things done on their own, day by day.', 'log'),
      btn('Move the game', 'Save this game to a file, or load one from another device.', 'move'),
      close), 'dim');
    if (r === 'epic') { if (await openGate()) await openEpicAdmin(); }
    else if (r === 'log') await openActivity();
    else if (r === 'move') await openMoveGame();
    else break;
  }
  showTitle();
}
const KIND_LABEL = { read: 'Reading', art: 'Art', food: 'Kitchen', music: 'Drums', epic: 'Epic Quest', 'free:read': 'Own idea · reading', 'free:art': 'Own idea · art', 'free:food': 'Own idea · food', 'free:music': 'Own idea · music' };
function openActivity() {
  const days = {};
  for (const l of save.log) (days[l.d] = days[l.d] || []).push(l);
  for (const d of Object.keys(save.routines || {})) { const r = save.routines[d], t = []; if (r.am_brush || r.brush) t.push('brushed (morning)'); if (r.pm_brush) t.push('brushed (night)'); if (r.floss) t.push('flossed'); if (t.length) (days[d] = days[d] || []).push({ k: 'bath', t: t.join(', ') }); }
  const keys = Object.keys(days).sort().reverse().slice(0, 21);
  const list = h('div', { class: 'alist' });
  if (!keys.length) list.append(h('p', { class: 'gnow' }, 'Nothing yet. This page fills in as quests get done from now on.'));
  for (const d of keys) {
    list.append(h('h3', {}, d === todayKey() ? 'Today' : fmtDay(d)));
    list.append(h('ul', {}, days[d].map((l) => h('li', { class: l.k.startsWith('free') ? 'own' : '' }, h('b', {}, (KIND_LABEL[l.k] || (l.k === 'bath' ? 'Bathroom' : l.k)) + ': '), l.k.startsWith('free') ? `“${l.t}”` : l.t))));
  }
  const n = Object.keys(save.practiceDays).length;
  const close = h('button', { class: 'ghostbtn', type: 'button' }, 'Back');
  close.addEventListener('click', () => { AU.sfx('tap'); Modal.close(null); });
  return Modal.show(card('grownups activity', h('div', { class: 'qkicker' }, 'For grown-ups'), h('h2', {}, 'Day by day'),
    h('p', { class: 'gnow' }, `Drum practice: ${n} ${n === 1 ? 'day' : 'days'} in all. "Own idea" lines are things typed in as done without a quest; everything here is on the honor system.`), list, close), 'dim');
}
async function openEpicAdmin() {
  for (;;) {
    const e = save.epic;
    const r = await (e ? epicStatusCard(e) : epicFormCard());
    if (!r) return;
  }
}
function epicStatusCard(e) {
  const K = EPIC_KINDS[e.kind], left = epicDaysLeft(e);
  const btn = (cls, text, fn) => { const b = h('button', { class: cls, type: 'button' }, text); b.addEventListener('click', () => { AU.sfx('tap'); fn(); }); return b; };
  const msg = h('p', { class: 'gmsg' });
  const kids = [h('div', { class: 'qkicker' }, 'For grown-ups · Epic Quest'), h('h2', {}, e.title),
    h('p', { class: 'gnow' }, `Prize: ${e.prize}. Started ${fmtStamp(e.startedAt)}.${left === null ? '' : left >= 0 ? ` ${left} ${left === 1 ? 'day' : 'days'} left.` : ` Past its ${e.days}-day goal (the quest stays open).`}`),
    epicStars(e)];
  if (e.state === 'won') {
    kids.push(h('p', { class: 'ecount' }, `Finished ${fmtStamp(e.wonAt)}! The prize is owed.`),
      h('div', { class: 'gbtns' }, btn('big', 'The prize has been given', () => { epicGiven(); Modal.close('again'); })));
  } else {
    kids.push(h('p', { class: 'ecount' }, `${e.n} of ${e.total} ${K.word}s${e.log.length ? `. Last one: ${fmtDay(e.log[e.log.length - 1])}` : ''}`),
      h('div', { class: 'gbtns' },
        btn('ghost2', `− 1 ${K.word}`, () => { e.n = Math.max(0, e.n - 1); e.log.pop(); persist(); Modal.close('again'); }),
        btn('ghost2', `+ 1 ${K.word}`, () => { if (e.n < e.total) { e.n++; e.log.push(todayKey()); persist(); } Modal.close('again'); }),
        btn('ghost2', 'Cancel this quest', () => {
          msg.innerHTML = '';
          msg.append(h('span', {}, 'Cancel it? Progress is erased.'), btn('big', 'Yes, cancel it', () => { logDone('epic', `Cancelled by a grown-up: ${e.title}`); save.epic = null; persist(); Modal.close('again'); }), btn('ghostbtn', 'Keep it', () => { msg.textContent = ''; }));
        })));
  }
  if (save.epicDone.length) kids.push(h('p', { class: 'gnow' }, `Finished before: ${save.epicDone.map((d) => `${d.title} (${d.prize})`).join('; ')}`));
  kids.push(msg, btn('ghostbtn', 'Back', () => Modal.close(null)));
  return Modal.show(card('grownups', ...kids), 'dim');
}
function epicFormCard() {
  const st = { kind: 'book', prize: 'pizza', days: 0 };
  const title = h('input', { class: 'tin', type: 'text', maxlength: '48', autocomplete: 'off', 'aria-label': 'The quest' });
  const total = h('input', { class: 'tin num', type: 'text', inputmode: 'numeric', maxlength: '2', autocomplete: 'off', 'aria-label': 'How many' });
  const prize = h('input', { class: 'tin', type: 'text', maxlength: '28', autocomplete: 'off', 'aria-label': 'The prize' });
  const totalLab = h('span', {});
  const seg = (key, opts, after) => {
    const row = h('div', { class: 'seg' });
    for (const [val, label] of opts) {
      const b = h('button', { type: 'button', class: st[key] === val ? 'on' : '' }, label);
      b.addEventListener('click', () => { AU.sfx('tap'); st[key] = val; [...row.children].forEach((c) => c.classList.toggle('on', c === b)); if (after) after(val); });
      row.append(b);
    }
    return row;
  };
  const PH = { book: 'Read all of Ivy and Bean', drum: 'Practice drums 7 days', custom: 'Write and draw a 10-page story' };
  const LAB = { book: 'Chapters in the book', drum: 'Practice days', custom: 'Steps' };
  const setKind = (k) => { title.placeholder = PH[k]; totalLab.textContent = LAB[k]; total.value = String(EPIC_KINDS[k].def); };
  const setPrize = (k) => { const p = EPIC_PRIZES.find((x) => x[0] === k); prize.value = k === 'other' ? '' : p[1]; if (k === 'other') prize.focus(); };
  setKind('book'); setPrize('pizza');
  const msg = h('p', { class: 'gmsg' });
  const go = h('button', { class: 'big', type: 'button' }, 'Start this Epic Quest'), back = h('button', { class: 'ghostbtn', type: 'button' }, 'Back');
  go.addEventListener('click', () => {
    const t = title.value.trim() || title.placeholder, n = parseInt(total.value, 10), p = prize.value.trim();
    if (!(n >= 1 && n <= 60)) { msg.textContent = 'How many? Pick a number from 1 to 60.'; return; }
    if (!p) { msg.textContent = 'What is the prize?'; return; }
    const pk = EPIC_PRIZES.find((x) => x[0] === st.prize);
    save.epic = { id: Date.now(), kind: st.kind, title: t, prize: p, picon: pk[2], total: n, n: 0, days: st.days, startedAt: Date.now(), state: 'active', seen: false, log: [] };
    logDone('epic', `Started by a grown-up: ${t} (${n} ${EPIC_KINDS[st.kind].word}s, prize: ${p})`);
    persist(); AU.sfx('chime'); title.blur(); Modal.close('again');
  });
  back.addEventListener('click', () => { AU.sfx('tap'); Modal.close(null); });
  const row = (label, ...kids) => h('label', { class: 'frow2' }, typeof label === 'string' ? h('span', {}, label) : label, ...kids);
  const past = save.epicDone.length ? h('p', { class: 'gnow' }, `Finished before: ${save.epicDone.map((d) => `${d.title} (${d.prize})`).join('; ')}`) : null;
  return Modal.show(card('grownups eform',
    h('div', { class: 'qkicker' }, 'For grown-ups · New Epic Quest'),
    h('p', { class: 'gnow' }, 'One big challenge at a time, with a real prize you hand over at the end. It shows up as a golden scroll the next time the game opens.'),
    seg('kind', Object.keys(EPIC_KINDS).map((k) => [k, EPIC_KINDS[k].name]), setKind),
    row('The quest', title), row(totalLab, total, h('em', {}, 'Each one is a star to light. Drum days light up by themselves after practice.')),
    h('div', { class: 'frow2' }, h('span', {}, 'The prize'), seg('prize', EPIC_PRIZES.map((p) => [p[0], p[1]]), setPrize)), row('Prize name', prize),
    h('div', { class: 'frow2' }, h('span', {}, 'Finish within'), seg('days', [[0, 'No deadline'], [7, '1 week'], [14, '2 weeks'], [30, '1 month']])),
    past, msg, h('div', { class: 'gbtns' }, go, back)), 'dim');
}
