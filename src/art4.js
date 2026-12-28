// ===================== Chapter four art: the Music Room, prize icons =====================
function emblemIcon4(kind) {
  const [c, g] = mk(20, 20);
  switch (kind) {
    case 'drum': D.r(g, 3, 8, 14, 8, '#C8323C'); D.ell(g, 10, 16, 7, 2, '#A82A36'); D.ell(g, 10, 8, 7, 2, '#F4EBD9'); D.r(g, 3, 9, 14, 1, '#DCA438'); D.r(g, 3, 14, 14, 1, '#DCA438');
      for (const x of [5, 9, 13]) D.line(g, x, 10, x + 2, 13, '#F2D27A'); D.line(g, 2, 1, 8, 6, '#E8C8A0'); D.line(g, 18, 1, 12, 6, '#E8C8A0'); break;
    case 'timer': D.disc(g, 10, 11, 8, '#C8323C'); D.disc(g, 10, 11, 6, '#FFFDF4'); D.r(g, 8, 1, 4, 2, '#7E93A3'); D.r(g, 9, 3, 2, 1, '#7E93A3'); D.r(g, 10, 7, 1, 5, C.ink); D.r(g, 10, 11, 4, 1, C.ink); D.p(g, 16, 4, '#7E93A3'); D.p(g, 17, 5, '#7E93A3'); break;
    case 'ticket': D.r(g, 1, 5, 18, 11, '#F2C230'); D.r(g, 1, 5, 18, 2, '#FFE38A'); D.r(g, 1, 14, 18, 2, '#C8962A'); g.clearRect(0, 9, 2, 3); g.clearRect(18, 9, 2, 3);
      for (const y of [7, 9, 11, 13]) D.p(g, 6, y, '#96700A'); D.twinkle(g, 12, 10, 2, '#C8323C'); D.p(g, 12, 10, '#FFFFFF'); break;
    case 'pizza': D.poly(g, [[2, 3], [18, 3], [10, 19]], '#F2C94C'); D.r(g, 2, 2, 17, 3, '#C8862E'); D.r(g, 3, 2, 15, 1, '#E8B870');
      for (const [x, y] of [[7, 7], [12, 8], [9, 12]]) { D.disc(g, x, y, 1.6, '#C8323C'); D.p(g, x, y, '#E8686A'); } D.p(g, 13, 5, '#6F9A45'); D.p(g, 6, 5, '#6F9A45'); D.p(g, 11, 15, '#6F9A45'); break;
    case 'sushi': D.ell(g, 10, 12, 8, 5, '#2E3D2A'); D.ell(g, 10, 9, 8, 5, '#2E3D2A'); D.r(g, 2, 9, 17, 4, '#2E3D2A'); D.ell(g, 10, 9, 7, 4, '#FFFDF4');
      D.disc(g, 8, 9, 2, '#F28A5A'); D.disc(g, 12, 8, 2, '#6F9A45'); D.p(g, 11, 11, '#F2C94C'); D.p(g, 12, 11, '#F2C94C'); D.p(g, 7, 8, '#FFB890'); break;
    case 'cone': D.poly(g, [[5, 10], [15, 10], [10, 19]], '#C8946A'); D.line(g, 7, 11, 11, 16, '#9C6B45'); D.line(g, 13, 11, 9, 16, '#9C6B45'); D.disc(g, 10, 7, 5, '#F7B6C8'); D.disc(g, 8, 5, 1, '#FFFFFF'); D.disc(g, 10, 2, 1, '#C8323C'); D.r(g, 5, 9, 11, 2, '#E98AA2'); break;
    case 'trophy': D.r(g, 6, 2, 8, 8, '#DCA438'); D.ell(g, 10, 10, 4, 2, '#DCA438'); D.r(g, 6, 2, 8, 1, '#F2D27A'); D.r(g, 7, 3, 1, 5, '#FFF1C8'); D.ring(g, 4, 5, 2, '#DCA438'); D.ring(g, 15, 5, 2, '#DCA438');
      D.r(g, 9, 12, 2, 3, '#B8862E'); D.r(g, 6, 15, 8, 3, '#7A4E33'); D.r(g, 6, 15, 8, 1, '#9C6B45'); break;
  }
  return outlined(c, C.ink);
}
function makeIcons4() {
  for (const k of ['drum', 'timer', 'ticket', 'pizza', 'sushi', 'cone', 'trophy']) ICONS['e_' + k] = emblemIcon4(k);
}

// ===================== The Music Room =====================
const MUS = { stand: [232, 126], kit: [136, 132], door: [20, 150], stage: [68, 208], pot: [80, 146] };
function paintMusic(g) {
  const rnd = rand(77);
  D.r(g, 0, 0, W, H, '#24140E');
  // ceiling with beams and a bar of stage lights
  D.r(g, 0, 0, W, 30, '#3A2230'); for (let x = 22; x < W; x += 60) { D.r(g, x, 0, 8, 30, C.wood2); D.r(g, x, 0, 1, 30, C.wood4); }
  D.r(g, 0, 28, W, 4, C.wood2); D.r(g, 0, 28, W, 1, C.wood4);
  D.r(g, 84, 22, 106, 2, '#2A2430');
  for (const [x, c] of [[96, '#E8628A'], [136, '#F2C94C'], [176, '#5ACDE0']]) { D.r(g, x - 1, 24, 2, 3, '#2A2430'); D.poly(g, [[x - 4, 27], [x + 4, 27], [x + 6, 34], [x - 6, 34]], '#3A3442'); D.r(g, x - 5, 34, 11, 2, c); D.p(g, x - 4, 34, '#FFFFFF'); }
  // padded wall: soft plum diamonds, so the drums do not wake the whole forest
  D.r(g, 0, 32, W, 120, '#6E4A70');
  for (let y = 36; y < 116; y += 14) for (let x = ((y - 36) / 14) % 2 ? 0 : -9; x < W; x += 18) { D.poly(g, [[x + 9, y], [x + 17, y + 7], [x + 9, y + 14], [x + 1, y + 7]], '#7A567C'); D.p(g, x + 9, y + 7, '#DCA438'); D.line(g, x + 3, y + 5, x + 8, y + 1, '#8A6690'); }
  // wooden panels along the bottom of the wall
  D.r(g, 0, 116, W, 36, C.wood3); D.r(g, 0, 116, W, 2, C.wood5); D.r(g, 0, 118, W, 1, C.wood2);
  for (let x = 0; x < W; x += 16) { D.r(g, x, 119, 1, 33, C.wood2); D.r(g, x + 1, 119, 1, 33, C.wood4); }
  // door back to the library (left)
  D.r(g, 4, 88, 32, 64, C.wood1); planksV(g, 7, 92, 26, 60, 6, ['#A86A44', '#9A5E3A', '#B07448'], rnd, false); D.disc(g, 28, 122, 2, C.gold);
  D.r(g, 4, 80, 32, 8, C.wood1); D.r(g, 5, 81, 30, 6, C.wood5); text3(g, 'LIBRARY', 5 + (30 - text3w('LIBRARY')) / 2, 82, '#5A2844');
  // round window onto the forest (right)
  D.disc(g, 246, 66, 21, C.wood2); D.disc(g, 246, 66, 18, '#BFE0EE');
  leafMass(g, 238, 74, 11, 8, ['#36421B', '#5D6A3E', '#7A8A4C'], rnd, 16); leafMass(g, 256, 62, 8, 9, ['#36421B', '#5D6A3E', '#7A8A4C'], rnd, 12);
  D.ell(g, 240, 56, 6, 2, '#FFFFFF'); D.ring(g, 246, 66, 18, C.wood1); D.ring(g, 246, 66, 21, C.wood4);
  D.r(g, 245, 48, 2, 36, C.wood2); D.r(g, 228, 65, 36, 2, C.wood2);
  // a shelf of records under the window
  D.r(g, 218, 104, 62, 3, C.wood4); D.r(g, 218, 104, 62, 1, C.wood5);
  ['#C8323C', '#3E5AA8', '#F2C94C', '#6F9A45', '#9A6AB0', '#E8893F', '#E98AA2'].forEach((c, i) => { const x = 221 + i * 8; D.r(g, x, 92, 7, 12, '#2A2430'); D.r(g, x + 1, 93, 5, 10, c); D.p(g, x + 3, 98, '#2A2430'); });
  // floor: warm planks
  D.r(g, 0, 152, W, 48, '#9C6B45');
  for (let y = 152, r = 0; y < H; r++) { const hh = 6 + r * 2; D.r(g, 0, y, W, 1, '#7A4E33'); for (let x = (r % 2) * 20 - 10; x < W; x += 40) D.r(g, x, y, 1, hh, '#7A4E33'); y += hh; }
  D.dith(g, 0, 152, W, 6, '#7A4E33', 1);
  // the stage: a low wooden riser with a round rug
  const [sx, ex] = MUS.stage;
  D.r(g, sx, 142, ex - sx, 11, '#BD8C5E'); D.r(g, sx, 142, ex - sx, 1, '#E0B888'); for (let x = sx + 12; x < ex; x += 24) D.r(g, x, 143, 1, 10, '#A87A4E');
  D.r(g, sx, 153, ex - sx, 7, C.wood2); D.r(g, sx, 153, ex - sx, 1, C.wood1); D.r(g, sx, 159, ex - sx, 1, C.wood0);
  for (let x = sx + 6; x < ex; x += 14) D.twinkle(g, x, 156, 1, '#DCA438');
  D.ell(g, 136, 148, 50, 4, '#A82A36'); D.ell(g, 136, 148, 46, 3, '#C8323C'); D.ell(g, 136, 148, 30, 2, '#E8686A');
  // Bonk's very first drum: a soup pot, upside down, with two wooden spoons
  drawPotDrum(g);
  // the music stand (front right): where the practice quest lives
  D.r(g, 231, 136, 2, 30, '#3A3442'); D.line(g, 232, 166, 225, 171, '#3A3442'); D.line(g, 232, 166, 239, 171, '#3A3442'); D.r(g, 231, 166, 2, 5, '#3A3442');
  D.r(g, 220, 116, 24, 20, '#2A2430'); D.r(g, 221, 117, 22, 18, '#5A5462'); D.r(g, 219, 135, 26, 2, '#2A2430');
  D.r(g, 223, 118, 18, 16, '#FFFDF4'); for (const y of [121, 125, 129]) D.r(g, 225, y, 14, 1, '#B0A090');
  for (const [x, y] of [[227, 120], [231, 124], [235, 122], [229, 128], [236, 128]]) { D.r(g, x, y, 2, 2, C.ink); D.r(g, x + 1, y - 3, 1, 3, C.ink); }
}
function drawPotDrum(g) {
  const [x, y] = MUS.pot;
  D.ell(g, x, y, 8, 2, '#4A4452'); D.r(g, x - 8, y - 9, 17, 9, '#7E93A3'); D.r(g, x - 8, y - 9, 3, 9, '#A8BCC8'); D.ell(g, x, y - 9, 8, 2, '#5A6A7A');
  D.r(g, x - 11, y - 4, 3, 2, '#5A6A7A'); D.r(g, x + 9, y - 4, 3, 2, '#5A6A7A');
  D.line(g, x - 6, y - 10, x - 12, y - 15, '#9C6B45'); D.ell(g, x - 13, y - 16, 1, 1, '#C8946A'); D.line(g, x + 5, y - 10, x + 11, y - 15, '#9C6B45'); D.ell(g, x + 12, y - 16, 1, 1, '#C8946A');
}
// one drum seen from the front-top: shell, two hoops, a pale head on top
function drawShell(g, cx, top, rx, hgt, shell, dy = 0) {
  top += dy;
  D.ell(g, cx, top + hgt, rx, 2, mix(shell, '#000000', 0.35)); D.r(g, cx - rx, top, rx * 2 + 1, hgt, shell); D.r(g, cx - rx, top, 2, hgt, mix(shell, '#FFFFFF', 0.3));
  D.r(g, cx - rx, top + 1, rx * 2 + 1, 1, '#DCA438'); D.r(g, cx - rx, top + hgt - 1, rx * 2 + 1, 1, '#DCA438');
  D.ell(g, cx, top, rx, 2, '#DCA438'); D.ell(g, cx, top, rx - 1, 1, '#F4EBD9');
}
// a piece of the kit jumps a pixel for a moment when it is hit
function hitDy(S, k) { const h = S && S.kitHit && S.kitHit[k]; return h && T - h < 0.12 ? 1 : 0; }
function drawKick(g, S) {
  const dy = hitDy(S, 'kick'), [cx, cy] = [136, 132 + dy];
  D.r(g, cx - 14, cy + 9, 3, 5, '#5A5462'); D.r(g, cx + 12, cy + 9, 3, 5, '#5A5462');
  D.disc(g, cx, cy, 13, '#8C1E28'); D.disc(g, cx, cy, 12, '#DCA438'); D.disc(g, cx, cy, 11, '#C8323C'); D.disc(g, cx, cy, 9, '#F4EBD9');
  D.ring(g, cx, cy, 9, '#E2D6C0'); D.twinkle(g, cx, cy, 3, '#F2B030'); D.p(g, cx, cy, '#FFFFFF'); D.p(g, cx - 5, cy - 5, '#FFFFFF');
}
function drawSnare(g, S) {
  const dy = hitDy(S, 'snare');
  D.r(g, 111, 136, 1, 10, '#7E93A3'); D.line(g, 111, 146, 106, 149, '#7E93A3'); D.line(g, 111, 146, 116, 149, '#7E93A3');
  drawShell(g, 111, 130, 8, 6, '#E8EEF4', dy);
}
function drawHiHat(g, S) {
  const dy = hitDy(S, 'hihat');
  D.r(g, 94, 122, 1, 25, '#7E93A3'); D.line(g, 94, 147, 90, 150, '#7E93A3'); D.line(g, 94, 147, 98, 150, '#7E93A3');
  D.ell(g, 94, 123 + dy, 8, 1, '#B8862E'); D.ell(g, 94, 121 + dy * 2, 8, 1, '#F2D27A'); D.p(g, 90, 121 + dy * 2, '#FFFBE0'); D.r(g, 94, 117, 1, 4, '#7E93A3');
}
function drawToms(g, S) {
  D.r(g, 135, 112, 2, 9, '#7E93A3'); D.r(g, 126, 114, 20, 1, '#7E93A3');
  drawShell(g, 125, 107, 6, 8, '#3E5AA8', hitDy(S, 'tom1')); drawShell(g, 147, 107, 6, 8, '#3E5AA8', hitDy(S, 'tom2'));
}
function drawCrash(g, S) {
  const h = S && S.kitHit && S.kitHit.crash, k = h && T - h < 0.7 ? Math.round(Math.sin((T - h) * 30) * 2 * (1 - (T - h) / 0.7)) : 0;
  D.r(g, 170, 104, 1, 43, '#7E93A3'); D.line(g, 170, 147, 165, 150, '#7E93A3'); D.line(g, 170, 147, 175, 150, '#7E93A3');
  D.line(g, 159, 103 + k, 181, 103 - k, '#B8862E'); D.line(g, 160, 102 + k, 180, 102 - k, '#F2D27A'); D.p(g, 164, 102 + k, '#FFFBE0'); D.r(g, 169, 100, 3, 2, '#7E93A3');
}
function drawStool(g) {
  D.r(g, 187, 138, 1, 9, '#7E93A3'); D.line(g, 187, 147, 182, 150, '#7E93A3'); D.line(g, 187, 147, 192, 150, '#7E93A3');
  D.ell(g, 187, 137, 7, 2, '#2A2430'); D.ell(g, 187, 136, 7, 2, '#C8323C'); D.r(g, 183, 135, 4, 1, '#E8686A');
}
function drawDiscoBall(g, t) {
  const x = 72, y = 48;
  D.r(g, x, 32, 1, 9, '#5A5462'); D.disc(g, x, y, 7, '#7E93A3'); D.disc(g, x, y, 6, '#C8D4DC');
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i + j + 10) % 2 === 0 && Math.hypot(i, j) < 2.9) D.r(g, x + i * 2 - 1, y + j * 2 - 1, 2, 2, '#9AAABE');
  const cols = ['#FFFFFF', '#F7B6C8', '#9AE8F0', '#FFE38A'];
  for (let i = 0; i < 4; i++) { const a = t * 0.9 + i * 1.57; D.p(g, x + Math.round(Math.cos(a) * 4), y + Math.round(Math.sin(a * 1.3) * 4), cols[i]); }
  // little lights drifting over the wall
  for (let i = 0; i < 7; i++) { const a = t * 0.5 + i * 0.9; D.r(g, 44 + ((i * 37 + Math.round(t * 9)) % 200), 40 + Math.round((Math.sin(a) + 1) * 30), 2, 1, cols[i % 4]); }
}
function drawAmp(g, S) {
  const h = S && S.kitHit && S.kitHit.amp, k = h && T - h < 0.3 ? 1 : 0;
  D.r(g, 40, 122, 24, 38, C.ink); D.r(g, 41, 123, 22, 36, '#3A3442'); D.r(g, 41, 123, 22, 2, '#5A5462');
  D.disc(g, 52, 133, 6 + k, '#1E1A24'); D.disc(g, 52, 133, 4 + k, '#5A5462'); D.disc(g, 52, 133, 1, '#9AAABE');
  D.disc(g, 52, 149, 8 + k, '#1E1A24'); D.disc(g, 52, 149, 6 + k, '#5A5462'); D.disc(g, 52, 149, 2, '#9AAABE'); D.p(g, 61, 125, '#E8628A');
}
function drawBanner(g) {
  D.line(g, 98, 40, 104, 46, '#8A7A60'); D.line(g, 174, 40, 168, 46, '#8A7A60');
  D.r(g, 100, 45, 72, 14, C.ink); D.r(g, 101, 46, 70, 12, '#F2C94C'); D.r(g, 101, 46, 70, 2, '#FFE38A'); D.r(g, 101, 56, 70, 2, '#DCA438');
  text3(g, 'THE SPARKEES', 101 + (70 - text3w('THE SPARKEES')) / 2, 50, '#8C1E28');
  D.twinkle(g, 105, 51, 1, '#C8323C'); D.twinkle(g, 167, 51, 1, '#C8323C');
}
function drawGuitar(g) {
  const x = 204, y = 92;
  D.r(g, x - 1, y - 34, 3, 4, '#2A2430'); D.r(g, x, y - 30, 1, 24, '#7A4E33'); D.r(g, x - 1, y - 30, 1, 24, '#5A3826');
  D.disc(g, x, y, 7, C.ink); D.disc(g, x, y, 6, '#E8893F'); D.disc(g, x, y - 8, 4, C.ink); D.disc(g, x, y - 8, 3, '#E8893F'); D.disc(g, x, y - 2, 2, '#3A2016'); D.r(g, x - 3, y + 3, 7, 1, '#3A2016'); D.p(g, x - 3, y - 3, '#FFC890');
  D.r(g, x + 1, y - 30, 1, 34, '#E98AA2');
}
function drawKeys(g, S) {
  const h = S && S.kitHit && S.kitHit.keys, dn = h && T - h < 0.25 ? Math.floor((T - h) * 40) % 9 : -1;
  D.r(g, 250, 142, 3, 18, C.wood1); D.r(g, 277, 142, 3, 18, C.wood1);
  D.r(g, 247, 132, 36, 11, C.ink); D.r(g, 248, 133, 34, 4, '#C8323C'); D.r(g, 248, 133, 34, 1, '#E8686A'); D.r(g, 248, 137, 34, 5, '#FFFDF4');
  for (let i = 0; i < 9; i++) { D.r(g, 251 + i * 4, 137, 1, 5, '#CBBCA3'); if (i === dn) D.r(g, 248 + i * 4, 138, 3, 4, '#FFE38A'); if (i % 7 !== 2 && i % 7 !== 6 && i < 8) D.r(g, 250 + i * 4, 137, 2, 3, C.ink); }
}
const MUSIC_ITEMS = {
  kick: { draw: (g, S) => drawKick(g, S), at: [136, 132] },
  snare: { draw: (g, S) => drawSnare(g, S), at: [111, 130] },
  hihat: { draw: (g, S) => drawHiHat(g, S), at: [94, 124] },
  toms: { draw: (g, S) => drawToms(g, S), at: [136, 110] },
  crash: { draw: (g, S) => drawCrash(g, S), at: [170, 106] },
  stool: { draw: (g) => drawStool(g), at: [187, 140] },
  shades: { draw: () => {}, at: [150, 176] },
  discoball: { draw: (g) => drawDiscoBall(g, T), at: [72, 50], thumb: (g) => { D.disc(g, 40, 30, 7, '#7E93A3'); D.disc(g, 40, 30, 6, '#C8D4DC'); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i + j + 10) % 2 === 0 && Math.hypot(i, j) < 2.9) D.r(g, 40 + i * 2 - 1, 30 + j * 2 - 1, 2, 2, '#9AAABE'); D.r(g, 40, 18, 1, 5, '#5A5462'); D.p(g, 37, 27, '#FFFFFF'); } },
  amp: { draw: (g, S) => drawAmp(g, S), at: [52, 140] },
  banner: { draw: (g) => drawBanner(g), at: [136, 52] },
  guitar: { draw: (g) => drawGuitar(g), at: [204, 84] },
  keys: { draw: (g, S) => drawKeys(g, S), at: [265, 138] },
};
ROOM_ITEMS.music = MUSIC_ITEMS;
// the toms hang off the bass drum, so draw them after it no matter which came first
function musicDrawOrder(list) { const o = ['banner', 'discoball', 'guitar', 'amp', 'keys', 'stool', 'crash', 'hihat', 'kick', 'toms', 'snare']; return list.slice().sort((a, b) => o.indexOf(a) - o.indexOf(b)); }
// the glow on the music stand once the room is awake
function drawStandGlow(g, k) { if (k > 0) D.glow(g, MUS.stand[0], MUS.stand[1], 16, '#FFE38A', 0.18 * k, 3); }
