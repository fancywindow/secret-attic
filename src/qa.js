// ===================== QA mode =====================
// Add ?qa to the address (…/secret-attic/?qa) to test a release without touching the real game:
//   - it uses its own save, which starts with every room already open (no intro to sit through)
//   - a QA button (bottom left) opens this release's test plan, with shortcuts for each step
//   - "Skip to tomorrow" moves the game's calendar forward; the real clock is not touched
// For each release: replace QA_PLAN below with the steps worth checking. Shortcuts are optional.
const QA_PLAN = {
  id: '2026-12-28',
  title: 'Music Room, Epic Quests, daily shuffle, own ideas',
  steps: [
    { t: 'Tap Keep playing. Drums play and you are offered the Music Room. Say yes: Bonk introduces himself.', btn: ['Set this up again', () => qaResetMusic()] },
    { t: 'Tap the music stand and start the timer. Ring it early, tap the stand, then "I practiced!". Answer two questions; presents appear. The first three are a bass drum, a snare and a hi-hat.', btn: ['Ring the timer now', () => qaRing()] },
    { t: 'Tap the piece of the drum kit you just earned. It plays its sound.' },
    { t: 'Skip to tomorrow. The music stand offers practice again. This time try "I had my drum lesson today".', btn: ['Skip to tomorrow', () => qaNextDay()] },
    { t: 'Look at the quest boards (stove, easel, quest book). Skip to tomorrow and look again: three quests each, none repeated from the day before.', btn: ['Kitchen', () => travelTo('kitchen')] },
    { t: 'On a quest board tap "I did something else, all on my own!", type a few words and send. You get a present, and the button shows as used for the day.' },
    { t: 'Add a test Epic Quest. Tap the gold trophy button, light all three stars, tell Greg, and get the golden ticket. Press and hold on the ticket to hand over the prize.', btn: ['Add a 3-chapter Epic Quest', () => qaEpic()] },
    { t: 'Go to the title screen and tap Grown-ups. Check the times-table question, the Epic Quest form, and "What has Zoe been doing?" (it should list everything you just did).', btn: ['Title screen', () => showTitle()] },
  ],
};
// a game that has already met everyone, so every room is open from the first tap
function qaSave() {
  return {
    stage: 'done', look: { skin: 0, hair: 0, hairColor: 0, shirt: 0 }, name: 'Zoe', seenMirror: true, lastRoom: 'library', doneAt: Date.now(),
    book: { q: 'animal', animal: 'fox', feel: 'funny' }, item: 'beanbag', books: [{ q: 'animal', animal: 'fox', feel: 'funny' }],
    items: { library: ['beanbag', 'lights'], studio: ['rug'], bath: ['duck'], kitchen: ['pots'], tower: [], music: [] },
    arts: [{ q: 'greg', feel: 'fun', at: Date.now() }], counts: { read: 1, art: 1, brush: 1, floss: 1 }, lib: { level: 2, build: 3 },
    flags: { hatch: true, dotMet: true, ch2: true, bathMet: true, bathAwake: true, kitchenKey: true, chefMet: true, kitchenAwake: true, towerSeen: true, towerBook: true, gregory: true },
    qaDays: 0, qaChecks: {},
  };
}
function qaBoot() {
  let has = false;
  try { has = !!localStorage.getItem(SAVE_KEY); } catch (e) { /* storage unavailable */ }
  if (!has) { for (const k of Object.keys(save)) delete save[k]; Object.assign(save, qaSave()); }
}
function qaMount() {
  const b = h('button', { id: 'hQA', class: 'hbtn', type: 'button', 'aria-label': 'QA test plan' }, 'QA');
  b.addEventListener('click', () => { if (isBusy() || Dlg.active || Modal.open || scene === SCENES.title) return; AU.sfx('page'); openQA(); });
  $('#hud').append(b);
}
function qaDayLabel() { const n = save.qaDays || 0; return n ? `${fmtDay(todayKey())} (today + ${n})` : `${fmtDay(todayKey())} (the real today)`; }
async function openQA() {
  const checks = (save.qaChecks = save.qaChecks || {}), mine = (checks[QA_PLAN.id] = checks[QA_PLAN.id] || []);
  const list = h('ol', { class: 'qalist' });
  QA_PLAN.steps.forEach((s, i) => {
    const box = h('button', { class: 'qabox' + (mine[i] ? ' on' : ''), type: 'button', 'aria-label': 'Checked' }, '✓');
    box.addEventListener('click', () => { mine[i] = !mine[i]; persist(); box.classList.toggle('on', !!mine[i]); AU.sfx(mine[i] ? 'pop' : 'tap'); });
    const li = h('li', {}, box, h('span', {}, s.t));
    if (s.btn) { const go = h('button', { class: 'ghost2', type: 'button' }, s.btn[0]); go.addEventListener('click', () => { AU.sfx('tap'); Modal.close(s.btn[1]); }); li.append(go); }
    list.append(li);
  });
  const tool = (text, fn) => { const b = h('button', { class: 'ghost2', type: 'button' }, text); b.addEventListener('click', () => { AU.sfx('tap'); Modal.close(fn); }); return b; };
  const rooms = ['library', 'studio', 'bath', 'kitchen', 'music'].map((r) => tool(ROOMS[r].name.replace('The ', ''), () => travelTo(r === 'library' ? libraryRoom() : r)));
  const x = h('button', { class: 'ghostbtn', type: 'button' }, 'Close');
  x.addEventListener('click', () => { AU.sfx('tap'); Modal.close(null); });
  const done = mine.filter(Boolean).length;
  const fn = await Modal.show(card('qa',
    h('div', { class: 'qkicker' }, `QA mode · build ${BUILD} · ${qaDayLabel()}`),
    h('h2', {}, QA_PLAN.title), h('p', { class: 'gnow' }, `${done} of ${QA_PLAN.steps.length} checked. This is a separate test game; nothing here touches the real one.`),
    list,
    h('div', { class: 'qatools' }, h('b', {}, 'Go to'), ...rooms),
    h('div', { class: 'qatools' }, h('b', {}, 'Tools'), tool('Skip to tomorrow', () => qaNextDay()), tool('Ring the timer now', () => qaRing()), tool('Title screen', () => showTitle()),
      tool('Uncheck all', () => { checks[QA_PLAN.id] = []; persist(); openQA(); }), tool('Reset the test game', () => qaReset())),
    x), 'dim');
  if (fn) fn();
}
async function qaNextDay() {
  save.qaDays = (save.qaDays || 0) + 1; persist(); updateHud();
  await cut(async () => { await say('n', `QA: it is now ${qaDayLabel()}. Quest boards, the music stand and the bathroom all start fresh.`); });
}
async function qaRing() {
  if (practicedToday()) { await cut(async () => { await say('n', 'QA: practice is already done for this day. Skip to tomorrow first.'); }); return; }
  save.practice = { start: Date.now() - PRACTICE_MIN * 60e3 + 1500, date: todayKey() }; persist(); updateHud(true);
  await cut(async () => { await say('n', 'QA: the practice timer rings in a second. Then tap the music stand (or the scroll button).'); });
}
function qaEpic() {
  save.epic = { id: Date.now(), kind: 'book', title: 'Read all of the QA Book', prize: 'Pizza night', picon: 'e_pizza', total: 3, n: 0, days: 7, startedAt: qaNow().getTime(), state: 'active', seen: false, log: [] };
  persist(); updateHud();
  return openEpic();
}
function qaResetMusic() {
  Object.assign(save.flags, { musicNews: false, bonkMet: false, musicAwake: false, kitDone: false });
  save.items.music = []; save.practiceDays = {}; save.practice = null; if (save.pending && save.pending.room === 'music') save.pending = null;
  persist(); location.reload();
}
function qaReset() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage unavailable */ } location.reload(); }
