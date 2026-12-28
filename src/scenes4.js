// ===================== The Music Room (Bonk) =====================
Object.assign(SFX, {
  kick() { AU.tone({ f: 120, slide: 45, d: 0.22, type: 'sine', v: 0.6 }); AU.noise({ d: 0.04, v: 0.2, f: 300 }); },
  snare() { AU.noise({ d: 0.16, v: 0.35, f: 2200, type: 'highpass' }); AU.tone({ f: 190, slide: 150, d: 0.09, type: 'triangle', v: 0.25 }); },
  hat() { AU.noise({ d: 0.05, v: 0.16, f: 7000, type: 'highpass' }); },
  tom(p) { AU.tone({ f: p || 170, slide: (p || 170) * 0.6, d: 0.22, type: 'sine', v: 0.45 }); AU.noise({ d: 0.03, v: 0.1, f: 500 }); },
  crash() { AU.noise({ d: 1.1, v: 0.22, f: 5000, type: 'highpass' }); AU.noise({ d: 0.5, v: 0.12, f: 3000, type: 'bandpass', q: 0.6 }); },
  pot() { AU.tone({ f: 620, d: 0.25, type: 'triangle', v: 0.16 }); AU.tone({ f: 933, d: 0.18, type: 'sine', v: 0.1 }); AU.noise({ d: 0.03, v: 0.15, f: 3000, type: 'highpass' }); },
  strum() { ['E4', 'A4', 'D5', 'G5'].forEach((n, i) => AU.tone({ f: n, t: i * 0.04, d: 0.5, type: 'triangle', v: 0.07 })); },
});
// hit one piece of the kit: the sound, and a little jump in the picture
const KIT_SFX = { kick: ['kick'], snare: ['snare'], hihat: ['hat'], tom1: ['tom', 190], tom2: ['tom', 140], crash: ['crash'], pot: ['pot'] };
function playKit(S, k) {
  const own = { tom1: 'toms', tom2: 'toms' }[k] || k;
  if (k !== 'pot' && !save.items.music.includes(own)) k = 'pot';
  const [name, p] = KIT_SFX[k];
  AU.sfx(name, p);
  S.kitHit[k] = T;
  if (k === 'pot') S.potHit = T;
}
SCENES.music = {
  song: 'drab', walk: [40, 172, 262, 194], room: 'music', host: 'bonk',
  enter(o = {}) {
    save.lastRoom = 'music';
    this.alive = bgOf('musAlive', W, H, paintMusic);
    this.drab = bgOf('musDrab', W, H, (g) => { g.drawImage(recolor(this.alive, drab), 0, 0); });
    const awake = !!save.flags.musicAwake;
    this.reveal = awake ? 999 : 0; this.song = awake ? 'warm' : 'drab';
    this.st = {}; this.presents = null; this.choosing = false; this.kitHit = {}; this.potHit = 0; this.standK = awake ? 1 : 0;
    zoe.visible = true;
    if (o.arrive) { zoe.x = 44; zoe.y = 188; zoe.face(1); } else { zoe.x = 150; zoe.y = 188; zoe.face(1); }
    this.bonk = new Sparkee({ r: 6, seed: 53, x: 196, y: 182, name: 'bonk', acc: 'sticks' });
    this.bonk.glow = awake ? 1 : 0.22; this.bonk.look = zoe;
    if (!save.flags.bonkMet) { this.bonk.visible = false; this.bonk.x = 86; this.bonk.y = 150; }
    this.sps = makeSparkees([{ x: 70, y: 186, seed: 33 }, { x: 104, y: 190, seed: 39 }]);
    this.sps.forEach((s, i) => { s.visible = awake; s.look = zoe; s.mode = 'wander'; s.speed = 20; s.area = [[48, 176, 96, 194], [90, 180, 140, 196]][i]; });
    this.actors = [zoe, this.bonk, ...this.sps];
    applyWearables(this);
    const self = this;
    const canPractice = () => save.flags.bonkMet && !practicedToday() && !self.presents && !save.pending;
    hints = [
      { x: MUS.stand[0], y: MUS.stand[1], strong: true, when: () => canPractice() && practiceLeft() !== 0 },
      { x: MUS.stand[0], y: MUS.stand[1], strong: true, off: 0.4, when: () => canPractice() && practiceLeft() === 0 },
      { x: 132, y: 186, strong: true, when: () => !!self.presents && !self.choosing },
    ];
    const line = (key, lines) => async () => { await say('n', cycle(lines, key, self.st)); };
    this.hotspots = [
      { rect: [2, 80, 36, 74], stand: [44, 188], act: () => self.toLibrary() },
      { rect: [224, 44, 46, 44], stand: [240, 184], face: 'front', act: line('win', ['A round window. The forest is right outside. The trees are tapping their branches.', 'A bird lands on the window. It bobs its head. It has rhythm.']) },
      { rect: [218, 90, 62, 16], stand: [246, 184], face: 'front', act: line('rec', ['A shelf of records. Every one is a different color.', 'One record is called "Greg Sings the Hits." There is one hit. It is called "Greg."']) },
      { rect: [40, 34, 200, 80], stand: [150, 184], face: 'front', act: line('wall', ['The wall is soft, like a pillow. So the drums do not wake up the whole forest.', 'You poke the wall. Boing. You poke it again. Boing.']) },
      { rect: [68, 140, 140, 20], stand: [150, 184], face: 'front', act: line('stage', ['The stage. Every band needs one. Even a band with one pot.', 'You stand very still and listen. The stage is humming. It wants a beat.']) },
      { rect: [67, 128, 26, 22], stand: [84, 176], face: 'front', act: async () => {
        playKit(self, 'pot');
        await say('n', cycle(['CLANG. It is a soup pot. Bonk plays it with two wooden spoons.', 'CLANG. Somewhere, Chef Noodle is looking for this pot.', 'CLANG. Honestly? Not a bad sound.'], 'pot', self.st));
      } },
      ...musicItemSpots(self),
      { rect: [216, 112, 32, 60], stand: [208, 184], face: 1, act: () => self.stand() },
      { hit: (x, y) => self.bonk.visible && Math.hypot(self.bonk.x - x, self.bonk.y - 8 - y) < 12, when: () => !self.presents, stand: () => [clamp(self.bonk.x - 22, 40, 250), clamp(self.bonk.y, 172, 194)], act: () => self.talkBonk() },
      { hit: (x, y) => self.sps.some((s) => s.visible && Math.hypot(s.x - x, s.y - 5 - y) < 9), when: () => !self.presents, act: async () => {
        const s = self.sps.filter((q) => q.visible).sort((a, b) => Math.hypot(a.x - self._tapX, a.y - self._tapY) - Math.hypot(b.x - self._tapX, b.y - self._tapY))[0];
        s.jump(70); bubble(s, cycle(['I play the triangle!', 'I am the dancer. Watch! ...That was it.', 'One, two, three, four!', 'I lost my tuba. It is very big. I do not know how.'], 'spk', self.st), 1600, true);
        await sleep(400);
      } },
      Presents.hotspot(self),
    ];
  },
  async toLibrary() {
    if (this.presents) { await say('bonk', 'WAIT! Your present!'); return; }
    AU.sfx('creak');
    await fadeOut(400);
    goScene('library', { from: 'music' });
  },
  async talkBonk() {
    const B = this.bonk;
    B.expr = 'happy';
    const left = practiceLeft();
    if (left !== null && left > 0) await say('bonk', `Your timer is going! ${Math.ceil(left / 60000)} more ${Math.ceil(left / 60000) === 1 ? 'minute' : 'minutes'}. Go play! Bonk will watch the clock.`);
    else if (left === 0 && !practicedToday()) await say('bonk', 'Ding! Ten minutes! Tap the music stand and tell Bonk all about it.');
    else await say('bonk', cycle([
      'Bonk. Like the sound. Bonk!',
      'A drummer is the clock of the band. But a clock that goes BOOM.',
      'Practice is just playing the same thing until your hands know it by heart.',
      'Greg wants to join the band. He plays the triangle. He only knows one note. It is the only note.',
      practicedToday() ? 'You practiced today! Bonk is still dancing about it.' : 'The music stand has your practice for today. Tap it!',
    ], 'bonk', this.st));
    B.expr = 'norm';
  },
  // the music stand: today's practice
  async stand() {
    if (!save.flags.bonkMet) return;
    if (this.presents || save.pending) { await say('bonk', 'Open your present first!'); return; }
    const r = await openPracticeCard();
    if (r === 'timer') { await this.tellPractice('timer'); return; }
    if (r === 'started') { this.bonk.expr = 'star'; this.bonk.jump(110); await say('bonk', 'The timer is going! Go, go, go! Play your drums! Come back when it dings.'); this.bonk.expr = 'norm'; return; }
    if (r === 'said' || r === 'lesson') {
      const c = await ask('bonk', r === 'lesson' ? 'A drum lesson! Did you play for ten whole minutes?' : 'You already practiced? For ten whole minutes?', ['Yes! Ten whole minutes!', 'Not yet.']);
      if (c === 1) { await say('bonk', 'No rush! The music stand has a timer. Tap it when you are ready to play.'); return; }
      await this.tellPractice(r);
      return;
    }
    if (r === 'free') await freeChoice('music');
  },
  async tellPractice(how) {
    const B = this.bonk;
    if (Math.hypot(zoe.x - 208, zoe.y - 184) > 6) await zoe.walkTo(208, 184);
    zoe.face(-1);
    await B.goto(182, 186, 50); B.look = zoe;
    B.expr = 'star'; B.jump(110); AU.sfx('cheer');
    await say('bonk', how === 'lesson' ? 'A LESSON! With a real drum teacher! Tell Bonk everything.' : 'TEN MINUTES! Bonk heard it through the floor! Tell Bonk everything.');
    const rec = { how, at: Date.now() };
    const P = PRACTICE.played;
    rec.played = await openPicker(P.q, P.options); AU.sfx('sparkle'); B.expr = 'happy';
    const lines = P.react[rec.played] || ['Ooh!', 'Bonk likes it.'];
    await say('bonk', lines[0]); await say('bonk', lines[1]);
    rec.feel = await openFeelingPicker(PRACTICE.feels, 'How did practice feel?'); AU.sfx('sparkle');
    const fl = PRACTICE.feelReact[rec.feel]; B.expr = rec.feel === 'tricky' ? 'norm' : 'happy';
    await say('bonk', fl[0]); await say('bonk', fl[1]);
    await this.drumMagic(rec);
  },
  async solo() {
    const B = this.bonk;
    B.drumming = true; B.hop(true);
    const beat = [['kick', 0], ['hihat', 200], ['snare', 400], ['hihat', 600], ['kick', 800], ['kick', 1000], ['snare', 1200], ['tom1', 1400], ['tom2', 1550], ['kick', 1700], ['crash', 1700]];
    for (const [k, t] of beat) setTimeout(() => { playKit(this, k); if (k === 'kick' || k === 'crash') burst(MUS.kit[0], MUS.kit[1] - 10, 5, { speed: 30, c: '#FFE38A', extra: { layer: 'front' } }); }, t);
    await sleep(2300);
    B.drumming = false; B.hop(false);
  },
  async drumMagic(rec) {
    const B = this.bonk, first = this.reveal < 340;
    zoe.mode = 'cheer';
    AU.sfx('whoosh');
    await streamMagic([zoe.x, zoe.y - 24], MUS.kit, 30, { colors: ['#E8628A', '#F2C94C', '#5ACDE0'] });
    AU.sfx('fwoomp');
    if (first) await wakeRoom(this, MUS.kit[0], MUS.kit[1], [B]);
    else { FX.flashColor = '#FFE9A8'; tween(600, (k) => { FX.flash = 0.4 * (1 - k); }); burst(MUS.kit[0], MUS.kit[1], 24, { speed: 50, c: '#FFD84A', up: 20, extra: { layer: 'front' } }); await sleep(600); }
    tween(800, (k) => { this.standK = k; });
    zoe.mode = 'front';
    // remember the practice
    const day = todayKey();
    save.practiceDays[day] = { how: rec.how, played: rec.played, feel: rec.feel };
    const keys = Object.keys(save.practiceDays).sort(); while (keys.length > 120) delete save.practiceDays[keys.shift()];
    save.practice = null; save.counts.music = (save.counts.music || 0) + 1;
    logDone('music', { timer: 'Drum practice (10-minute timer)', said: 'Drum practice (said she practiced)', lesson: 'Drum lesson' }[rec.how]);
    const epicUp = epicAuto('drum');
    persist(); updateHud();
    if (first) {
      save.flags.musicAwake = true; persist();
      AU.sfx('pop');
      for (const [i, s] of this.sps.entries()) { s.visible = true; s.glow = 1; s.x = 30; s.y = 188; s.mode = 'goto'; await sleep(250); s.jump(110); s.goto([70, 104][i], [186, 190][i], 70); }
      bubble(this.sps[0], 'Is that a BEAT?!', 1800, true);
      await sleep(1500);
      B.expr = 'star';
      await say('bonk', 'The music room is ALIVE! The band is back! Well. Two of them. And a pot.');
      this.sps.forEach((s, i) => { s.mode = 'wander'; s.area = [[48, 176, 96, 194], [90, 180, 140, 196]][i]; });
    }
    B.expr = 'happy';
    await B.goto(186, 176, 60);
    await say('bonk', cycle(['Your practice gave Bonk a beat. Listen!', 'Bonk has to play. Bonk cannot hold it in!', 'That practice went right into the drums. Watch this!'], 'solo', this.st));
    await this.solo();
    const n = save.counts.music;
    if (n > 1 && n % 5 === 0) await say('bonk', `That is ${n} practices! Your hands are getting so smart.`);
    if (epicUp) await say('bonk', 'And a new star on your Epic Quest! Tap the gold button to see.');
    await this.reward({ practice: true });
  },
  // practice brings back the drum kit, one piece at a time (plus other treasures);
  // an "own idea" brings a treasure, but kit pieces only come from practice
  async reward(o = {}) {
    if (this.presents) return;
    const kit = ['kick', 'snare', 'hihat', 'toms', 'crash', 'stool'];
    const left = ROOM_POOL('music').filter((k) => !save.items.music.includes(k));
    const kitLeft = shuffle(left.filter((k) => kit.includes(k))), other = shuffle(left.filter((k) => !kit.includes(k)));
    let items;
    if (!o.practice) items = other.slice(0, 3);
    else if (kitLeft.length === kit.length) items = ['kick', 'snare', 'hihat'];
    else items = shuffle([...kitLeft.slice(0, 1), ...shuffle([...kitLeft.slice(1), ...other]).slice(0, 2)]);
    const ok = Presents.offer(this, 'music', [[110, 192], [132, 196], [154, 192]], { items });
    if (!ok) {
      await say('bonk', o.practice ? 'The band has every instrument Bonk can think of!' : 'Bonk is all out of treasures for that. The drum kit pieces only come from practice!');
      await say('bonk', 'So here is the best present: a drum solo, just for you.');
      await this.solo();
      return this.afterPresent();
    }
    await zoe.walkTo(86, 188); zoe.face(1);
    await say('bonk', cycle(['Presents! A piece of the band is coming back. Tap them!', 'Thank-you presents! Bonk wrapped them with his sticks. Tap them!'], 'thx', this.st));
  },
  async onPlaced(item) {
    const B = this.bonk;
    AU.sfx('twinkle');
    const hit = { kick: 'kick', snare: 'snare', hihat: 'hihat', toms: 'tom1', crash: 'crash' }[item];
    if (hit) {
      await B.goto(clamp(MUSIC_ITEMS[item].at[0] + 20, 60, 220), 174, 70);
      B.drumming = true; playKit(this, hit); if (item === 'toms') setTimeout(() => playKit(this, 'tom2'), 180);
      await sleep(500); B.drumming = false; B.expr = 'star';
      await say('bonk', { kick: 'BOOM! A real bass drum! Goodbye, soup pot. (Bonk is keeping the soup pot.)', snare: 'CRACK! A snare drum! Bonk has goosebumps. Bonk is one big goosebump.', hihat: 'Tss! Tss! A hi-hat! Now Bonk can keep time like a real clock.', toms: 'DUM! DOOM! Tom-toms! They roll like thunder down a staircase.', crash: 'KSSSHHH! A crash cymbal! Bonk has waited 300 years to do that.' }[item]);
    } else if (item === 'shades') { for (const s of [B, ...this.sps]) { s.jump(100); burst(s.x, s.y - 10, 8, { speed: 20, c: '#7E93A3', extra: { layer: 'front' } }); } await say('bonk', 'Sunglasses for the whole band! Nobody can see anything. Everybody looks great.'); }
    else if (item === 'stool') await say('bonk', 'A throne! Bonk is a king now. King Bonk the Loud.');
    else if (item === 'banner') await say('bonk', 'THE SPARKEES! The band has a name! Bonk voted for "Bonk and the Bonks." Bonk lost.');
    else await Presents.admire(this, item, ['Ooh!', 'So loud!', 'So shiny!']);
    await this.afterPresent();
  },
  async afterPresent() {
    const B = this.bonk;
    B.expr = 'happy';
    const kit = ['kick', 'snare', 'hihat', 'toms', 'crash', 'stool'], have = kit.filter((k) => save.items.music.includes(k)).length;
    if (have === kit.length && !save.flags.kitDone) { save.flags.kitDone = true; persist(); await say('bonk', 'Look! A WHOLE drum kit! You built it. One practice at a time.'); }
    else if (have < kit.length) await say('bonk', `The drum kit has ${have} of ${kit.length} pieces. Every practice brings back more of the band.`);
    await say('bonk', practicedToday() ? 'The music stand is resting now. New practice tomorrow!' : 'And the music stand still has your practice for today!');
    B.expr = 'norm';
    await B.goto(196, 182, 50);
  },
  drawBg(g) {
    drawReveal(g, this.drab, this.alive, MUS.kit[0], MUS.kit[1], this.reveal);
    if (this.reveal >= 340) drawStandGlow(g, this.standK * (practicedToday() ? 0.3 : 1));
    const R = MUSIC_ITEMS;
    for (const k of musicDrawOrder(save.items.music)) { const it = R[k]; if (it) it.draw(g, this); }
    if (this.potHit && T - this.potHit < 0.12) { D.r(g, MUS.pot[0] - 9, MUS.pot[1] - 12, 19, 1, '#FFFFFF'); }
    if (this.presents) for (const p of this.presents) if (!p.gone) drawPresent(g, p.x, p.y, p.wrap, p.ribbon, p.lid);
  },
  drawFg() {},
  update(dt) {
    if (this.reveal < 340 && Math.random() < dt * 1.5) emit({ kind: 'mote', x: 20 + Math.random() * 250, y: 40 + Math.random() * 110, life: 5, c: '#B8B2C4', a: 0.6 });
  },
  start(o = {}) {
    if (!save.flags.bonkMet) {
      cut(async () => {
        FX.fade = 1; await fadeIn(500);
        await zoe.walkTo(120, 188); zoe.face(-1);
        await narrate('A music room!', 'There is a stage, a music stand, and a wall as soft as a pillow.', 'But everything is grey. And it is very, very quiet.');
        const B = this.bonk;
        AU.sfx('pot'); this.potHit = T; this.kitHit.pot = T;
        await sleep(500);
        B.visible = true; AU.sfx('pop'); B.jump(150);
        await B.goto(96, 180, 60);
        B.expr = 'star';
        await say('bonk', 'BOOM! ...Sorry. That was my mouth. I do not have a drum.');
        B.expr = 'happy';
        await say('bonk', 'I am Bonk. I am the drummer of the Sparkee band.');
        B.expr = 'sad';
        await say('bonk', 'When the magic faded, our instruments faded too. All I have is this soup pot. I borrowed it from Chef Noodle. He does not know.');
        B.expr = 'happy';
        await say('bonk', 'But YOU are learning the drums! Greg told me. Greg tells everybody everything.');
        await say('bonk', 'Here is the thing. A music room gets its magic from PRACTICE. Ten minutes of real drumming, out in the human world.');
        await say('bonk', 'Play the things your teacher shows you. Every time you practice, a piece of the band comes back.');
        await say('bonk', 'The music stand has a timer. Tap it!');
        save.flags.bonkMet = true; persist();
        await B.goto(196, 182, 60);
      });
    } else if (save.pending && save.pending.at === 'music') {
      cut(async () => { FX.fade = 1; await fadeIn(500); await say('bonk', 'Your present is still here!'); await this.reward(); });
    } else if (o.tell === 'music') {
      cut(async () => { FX.fade = 1; await fadeIn(500); await zoe.walkTo(208, 184); zoe.face(1); await this.stand(); });
    } else cut(async () => { FX.fade = 1; await fadeIn(500); await maybeResumeQuest(); });
  },
};
// tap the instruments you have earned to play them
function musicItemSpots(S) {
  const has = (k) => () => save.items.music.includes(k);
  const play = (k, more) => async () => { playKit(S, k); S.bonk.jump(50); if (more) await more(); else await sleep(120); };
  return [
    { rect: [240, 128, 44, 30], when: has('keys'), stand: [250, 184], face: 'front', act: async () => { S.kitHit.keys = T; ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => AU.tone({ f: n, t: i * 0.09, d: 0.3, type: 'triangle', v: 0.09 })); await sleep(300); } },
    { rect: [38, 120, 28, 42], when: has('amp'), stand: [70, 184], act: async () => { S.kitHit.amp = T; AU.sfx('kick'); await say('n', cycle(['The giant speaker goes THUMP. You feel it in your tummy.', 'You say "hello" into the speaker. It says "HELLO" back. Much bigger.'], 'amp', S.st)); } },
    { rect: [196, 56, 16, 46], when: has('guitar'), stand: [204, 184], face: 'front', act: async () => { AU.sfx('strum'); await say('n', cycle(['Strum! Three strings sing. The yarn one goes "fwip."', 'The tiny guitar is just the right size for a Sparkee. Or for one of your fingers.'], 'gtr', S.st)); } },
    { rect: [62, 38, 22, 22], when: has('discoball'), stand: [80, 184], face: 'front', act: async () => { AU.sfx('twinkle'); await say('n', cycle(['The disco ball spins. Tiny lights swim across the wall like fish.', 'A Sparkee tries to catch one of the lights. It will be busy for a while.'], 'disco', S.st)); } },
    { rect: [100, 44, 72, 16], when: has('banner'), stand: [136, 184], face: 'front', act: async () => { await say('n', cycle(['THE SPARKEES. It took them a long time to think of that name.', 'Under the big letters, tiny letters say: "featuring Greg, on triangle."'], 'ban', S.st)); } },
    { rect: [179, 130, 17, 20], when: has('stool'), stand: [188, 176], face: 'front', act: async () => { await say('n', cycle(['The drum throne. It spins! Wheee.', 'You are not allowed to sit on the throne. You sit on the throne. It is great.'], 'stool', S.st)); } },
    { rect: [160, 98, 22, 16], when: has('crash'), stand: [170, 176], face: 'front', act: play('crash') },
    { rect: [118, 104, 16, 14], when: has('toms'), stand: [126, 176], face: 'front', act: play('tom1') },
    { rect: [140, 104, 16, 14], when: has('toms'), stand: [146, 176], face: 'front', act: play('tom2') },
    { rect: [122, 118, 28, 28], when: has('kick'), stand: [136, 176], face: 'front', act: play('kick') },
    { rect: [102, 126, 18, 14], when: has('snare'), stand: [112, 176], face: 'front', act: play('snare') },
    { rect: [85, 116, 18, 12], when: has('hihat'), stand: [96, 176], face: 'front', act: play('hihat') },
  ];
}
