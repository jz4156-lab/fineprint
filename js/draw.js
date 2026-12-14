/* FinePrint drawings, made with the Minicharts pen (vendor/minicharts/engine.js, MIT, April Zhu).
   Each drawing is begin(seed) -> pen calls -> flush(), and returns an SVG string. The wash patterns the pen
   uses are collected as it draws, so refreshDefs() is called after every batch. */

const FP = {
  ink: INK, red: '#c25a48', soft: '#8a8174', paper: '#fbf6ec', card: '#fffdf8', desk: '#ece5d6',
  sage: '#a0cab4', gold: '#e2b34d', sky: '#bcccdb', rose: '#de9a89', tan: '#e3c999', wood: '#bd9963',
  plum: '#b797ad', moss: '#9aad7b', blue: '#96adc7', stone: '#c7cbcd'
};

function art(seed, fn, loose = .22){
  begin(seed); LOOSE = loose; fn(); flush(); LOOSE = 0; const s = out.join(''); out = []; return s;
}
function refreshDefs(){ const d = document.getElementById('mc-defs'); if (d) d.innerHTML = pencilDefs(); }
const raw = s => out.push(s);
const solid = (pts, col, op = 1) => raw(`<path d="${pathOf(pts)}Z" fill="${col}"${op < 1 ? ` opacity="${op}"` : ''}/>`);
const softShadow = (pts, dx = 3, dy = 4, op = .13) => solid(pts.map(([x, y]) => [x + dx, y + dy]), FP.ink, op);
const TXT = (x, y, s, o = {}) => TX(x, y, s, o);
const money = v => { const neg = v < 0; v = Math.abs(v); const [i, d] = v.toFixed(2).split('.'); return (neg ? '-' : '') + '$' + i.replace(/\B(?=(\d{3})+$)/g, ',') + '.' + d; };

/* ---------- small icons, about 28 x 28, top-left at (x, y) ---------- */
const ICON = {
  brush(x, y){ // PixelMuse: a paintbrush over a palette
    const pal = spline([[x+2,y+16],[x+8,y+8],[x+20,y+8],[x+27,y+15],[x+24,y+24],[x+14,y+27],[x+6,y+25]]);
    wash(pal, '#e9d3a8'); lid(pal, 1.1);
    for (const [cx, cy, c] of [[x+10,y+15,FP.red],[x+16,y+12,FP.blue],[x+22,y+16,FP.sage]]){ const o = oval(cx, cy, 2.4); flat(o, c); }
    const h = [[x+12,y+24],[x+25,y+3],[x+28,y+5],[x+15,y+26]]; wash(h, FP.wood); lid(h, 1);
  },
  tv(x, y){ // StreamNest: a small television with a play mark
    const b = rrect(x+1, y+5, 27, 19, 4); wash(b, FP.sky); lid(b, 1.1);
    const s = rrect(x+4, y+8, 21, 13, 2.5); flat(s, '#4b5568');
    solid([[x+12,y+11],[x+19,y+14.5],[x+12,y+18]], '#f2e9d6');
    ink([[x+9,y+28],[x+12,y+24]], 1); ink([[x+21,y+28],[x+18,y+24]], 1);
  },
  dumbbell(x, y){ // FitPulse
    const bar = [[x+6,y+13],[x+23,y+13],[x+23,y+16],[x+6,y+16]]; flat(bar, '#9a9da3');
    for (const [a, w, h] of [[x+1,5,15],[x+6,4,11],[x+19,4,11],[x+23,5,15]]){ const r = rrect(a, y+14.5-h/2, w, h, 1.6); wash(r, FP.rose); lid(r, 1); }
  },
  paper(x, y){ // Daily Ledger: a folded newspaper
    const p = [[x+3,y+4],[x+26,y+4],[x+26,y+26],[x+3,y+26]]; wash(p, '#f2e9d6'); lid(p, 1.1);
    flat([[x+6,y+7],[x+23,y+7],[x+23,y+11],[x+6,y+11]], '#55565e');
    rule([[[x+6,y+15],[x+14,y+15]],[[x+6,y+18],[x+14,y+18]],[[x+6,y+21],[x+14,y+21]],[[x+17,y+15],[x+23,y+15]]], '#8a8174', .9);
    const ph = [[x+17,y+17],[x+23,y+17],[x+23,y+23],[x+17,y+23]]; flat(ph, FP.moss);
  },
  cloud(x, y){ // Cloudbox
    const c = spline([[x+5,y+21],[x+3,y+16],[x+8,y+12],[x+11,y+7],[x+18,y+6],[x+22,y+11],[x+27,y+13],[x+27,y+20],[x+22,y+23],[x+9,y+23]]);
    wash(c, '#d8e4ee'); lid(c, 1.1); ink([[x+15,y+19],[x+15,y+12]], 1.1); ink([[x+12,y+15],[x+15,y+12],[x+18,y+15]], 1.1);
  },
  book(x, y){ // Wordly
    const l = [[x+2,y+7],[x+14,y+9],[x+14,y+26],[x+2,y+24]], r = [[x+14,y+9],[x+26,y+7],[x+26,y+24],[x+14,y+26]];
    wash(l, '#cfe0d4'); wash(r, '#e5efe7'); lid(l, 1); lid(r, 1);
    rule([[[x+5,y+13],[x+11,y+14]],[[x+5,y+17],[x+11,y+18]],[[x+17,y+14],[x+23,y+13]],[[x+17,y+18],[x+23,y+17]]], '#7f8c84', .8);
  },
  bag(x, y){ // RideClub: a delivery bag
    const b = rrect(x+4, y+10, 22, 17, 3); wash(b, '#a0cab4'); lid(b, 1.1);
    ink([[x+10,y+10],[x+10,y+5],[x+20,y+5],[x+20,y+10]], 1.1);
    ink([[x+9,y+17],[x+21,y+17]], 1);
  },
  tag(x, y){ // FinePrint's own mark: a tag on a string
    const t = [[x+9,y+6],[x+19,y+6],[x+24,y+11],[x+24,y+27],[x+4,y+27],[x+4,y+11]]; wash(t, '#f2e9d6'); lid(t, 1.2);
    const o = oval(x+14, y+11, 2.6); flat(o, FP.red); ink([[x+14,y+11],[x+14,y+1]], 1.1);
    rule([[[x+8,y+18],[x+20,y+18]],[[x+8,y+22],[x+17,y+22]]], FP.ink, .9);
  }
};

/* ---------- a paper price tag that hangs from its hole at (0, 0) ---------- */
const TAG_W = 150, TAG_H = 104;
function tagShape(w = TAG_W, h = TAG_H){ const x = -w/2, y = -14; return [[x+18,y],[x+w-18,y],[x+w,y+18],[x+w,y+h-7],[x+w-7,y+h],[x+7,y+h],[x,y+h-7],[x,y+18]]; }
function drawTag(s, {mini = false} = {}){
  const x = -TAG_W/2, y = -14, sh = tagShape();
  softShadow(sh, 3, 4, .12);
  fill(sh, s.paper || '#fbf4e4', {dx: .4, dy: .3, amp: .3});
  lid(sh, 1.25);
  // reinforcement ring and hole
  const ring = oval(0, 0, 8.5); flat(ring, s.ring); rim(ring, .8, mixC(s.ring, TONE, .45));
  solid(oval(0, 0, 3.2), FP.desk); rim(oval(0, 0, 3.2), .8, INK);
  ICON[s.icon](x + 12, y + 26);
  TXT(x + 46, y + 44, s.name, {size: 15.5, cls: 'ser'});
  const pr = money(s.price).replace('.00', '');
  TXT(x + 12, y + 79, pr, {size: 22, cls: 'ser'});
  TXT(x + 16 + pr.length * 12.4, y + 79, s.per === 'yr' ? '/yr' : '/mo', {size: 14, cls: 'lbl', col: '#6f675a'});
  const urgent = !!s.urgent; dot(x + 16, y + 94, 2.6, urgent ? FP.red : '#7fbf95', .7);
  TXT(x + 24, y + 98.5, s.when, {size: 12.5, cls: 'lbl', col: urgent ? FP.red : '#5a5246'});
}
/* the string from the rail (0, -L) down to the hole (0, 0), drawn as one pen stroke with a small knot */
function drawString(L, from = 0, to = 1){
  const a = -L + L * from, b = -L + L * to;
  ink([[0, a], [0.6, (a + b) / 2], [0, b]], 1.15, {over: 0});
  if (to === 1){ ink([[-3.5, -6], [0, -2], [3.5, -6]], 1, {over: 0}); }
}

/* ---------- the woven basket the cut tags fall into ---------- */
function drawBasketBack(cx, top, w, h){
  const L = cx - w/2, R = cx + w/2;
  const back = [[L + 10, top], [R - 10, top], [R - 4, top + 10], [L + 4, top + 10]];
  wash(back, '#a88458'); lid(back, 1.1);
}
function drawBasketFront(cx, top, w, h){
  const L = cx - w/2, R = cx + w/2, B = top + h;
  const body = [[L, top + 6], [R, top + 6], [R - 22, B], [L + 22, B]];
  softShadow(body, 0, 6, .1);
  wash(body, FP.wood);
  // weave: rows of short strokes, offset every other row
  for (let r = 0; r < 4; r++){
    const y0 = top + 14 + r * ((h - 16) / 4), k = (y0 - top - 6) / (h - 6), l = L + 22 * k + 6, rr = R - 22 * k - 6;
    rule([[[l, y0], [rr, y0]]], mixC(FP.wood, TONE, .45), .7);
    const pairs = []; for (let xx = l + (r % 2 ? 9 : 0); xx < rr - 6; xx += 18) pairs.push([[xx, y0 + 2], [xx + 9, y0 + 2]]);
    rule(pairs, '#f0dfbf', 1.6, .55);
  }
  const lip = rrect(L - 6, top, w + 12, 13, 6); wash(lip, '#c9a571'); lid(lip, 1.2);
  lid(body, 1.25);
  const plate = rrect(cx - 72, top + 26, 144, 26, 5); fill(plate, FP.paper, {dx: .3, dy: .3, amp: .2}); lid(plate, 1);
  TXC(cx, top + 39, 'Cancel basket', {size: 14, cls: 'lbl', col: '#5a5246'});
}

/* ---------- the rail at the top of the board ---------- */
function drawRail(x0, x1, y){
  const rod = [[x0, y - 4], [x1, y - 4], [x1, y + 4], [x0, y + 4]];
  wash(rod, '#c9a571'); lid(rod, 1.2);
  rule([[[x0 + 4, y - 1.5], [x1 - 4, y - 1.5]]], '#f3e3c2', 1.2, .8);
  for (const x of [x0 - 8, x1 + 8]){ const k = oval(x, y, 10); wash(k, '#b48f5c'); lid(k, 1.2); }
  // two brackets holding the rod to the wall
  for (const x of [x0 + 60, x1 - 60]){ const b = [[x - 7, y - 22], [x + 7, y - 22], [x + 5, y - 3], [x - 5, y - 3]]; wash(b, '#9a9da3'); lid(b, 1); }
}

/* ---------- hero: a checkout card with a magnifying glass over its small print ---------- */
function drawHero(){
  // the card
  const cx = 70, cy = 56, cw = 400, ch = 400;
  const card = rrect(cx, cy, cw, ch, 14); softShadow(card, 6, 8, .12); fill(card, FP.card, {dx: .3, dy: .3, amp: .2}); lid(card, 1.4);
  rule([[[cx, cy + 34], [cx + cw, cy + 34]]], '#d9d1c1', 1);
  for (const [i, c] of [[0, '#e3a597'], [1, '#e8cf8e'], [2, '#a8cdb7']]){ const o = oval(cx + 20 + i * 15, cy + 17, 4.2); flat(o, c); }
  const logo = rrect(cx + 26, cy + 56, 30, 30, 8); wash(logo, '#8e7cc3'); lid(logo, 1); ICON.brush(cx + 27, cy + 57);
  TXT(cx + 66, cy + 77, 'PixelMuse AI', {size: 16, cls: 'sans', col: '#55565e'});
  TXT(cx + 26, cy + 128, 'Unlock your HD results', {size: 26, cls: 'sans'});
  TXT(cx + 26, cy + 190, '$0.01', {size: 54, cls: 'sans'});
  TXT(cx + 178, cy + 190, 'today', {size: 22, cls: 'sans', col: '#77787f'});
  // the button
  const btn = rrect(cx + 26, cy + 228, cw - 52, 50, 12); wash(btn, '#d9684f'); lid(btn, 1.2);
  TXC(cx + cw/2, cy + 253, 'Start free trial', {size: 19, cls: 'sans', col: '#fff'});
  // tiny grey lines of small print
  const lines = [[cx + 26, cy + 306, 330], [cx + 26, cy + 320, 348], [cx + 26, cy + 334, 310], [cx + 26, cy + 348, 338], [cx + 26, cy + 362, 210]];
  rule(lines.map(([x, y, w]) => [[x, y], [x + w, y]]), '#bdbcc2', 3.2, .9);
  // the magnifier: lens centred over the small print
  const lx = 372, ly = 372, r = 112;
  const handle = [[lx + 70, ly + 82], [lx + 86, ly + 66], [lx + 168, ly + 140], [lx + 150, ly + 158]];
  softShadow(handle, 5, 7, .14); wash(handle, '#6b4f3a'); lid(handle, 1.3);
  rule([[[lx + 88, ly + 78], [lx + 156, ly + 142]]], '#a07c5c', 1.4, .8);
  const ferrule = [[lx + 66, ly + 78], [lx + 82, ly + 62], [lx + 96, ly + 75], [lx + 80, ly + 91]]; wash(ferrule, '#c7cbcd'); lid(ferrule, 1.1);
  const outer = oval(lx, ly, r + 9); softShadow(outer, 6, 8, .14); fill(outer, '#3c3d42', {dx: 0, dy: 0, amp: 0}); lid(outer, 1.4);
  const glass = oval(lx, ly, r); fill(glass, '#fffaf0', {dx: 0, dy: 0, amp: 0});
  clipped(glass, () => {
    rule([[[lx - 120, ly - 70], [lx + 130, ly - 70]]], '#d9d1c1', 1);
    TXT(lx, ly - 34, 'then', {size: 19, cls: 'sans', col: '#77787f', anchor: 'middle'});
    TXT(lx, ly + 8, '$49.99', {size: 44, cls: 'sans', anchor: 'middle'});
    TXT(lx, ly + 38, 'every month,', {size: 19, cls: 'sans', col: '#3b3c42', anchor: 'middle'});
    TXT(lx, ly + 62, 'renews automatically', {size: 17, cls: 'sans', col: '#3b3c42', anchor: 'middle'});
    rule([[[lx - 120, ly + 96], [lx + 130, ly + 96]]], '#d9d1c1', 1);
  });
  rim(glass, 2, '#ffffff', .9);
  ink(bend([lx - 80, ly - 52], [lx - 72, ly - 82], [lx - 40, ly - 94]), 3, {col: '#ffffff', over: 0});
  lid(glass, 1.3);
  // the red pen: ring around $49.99, labels with leaders
  ink(spline([[lx - 76, ly - 2], [lx - 10, ly - 30], [lx + 70, ly - 20], [lx + 64, ly + 18], [lx - 30, ly + 22], [lx - 80, ly + 2]], false), 1.6, {col: FP.red, over: 0});
  TXT(484, 190, 'what the page', {size: 25, col: FP.red}); TXT(484, 216, 'shouts', {size: 25, col: FP.red});
  lead([480, 198], [cx + 250, cy + 176]);
  TXT(14, 502, 'what you are agreeing to', {size: 25, col: FP.red});
  lead([270, 494], [lx - 70, ly + 82]);
  plus(600, 80, 7); plus(36, 40, 5); plus(616, 300, 5);
}

/* ---------- the brand mark in the top bar ---------- */
function drawBrandmark(){ ICON.tag(5, 6); }

/* ---------- a receipt for a year of charges ---------- */
function drawReceipt(lines, total, note){
  // lines: [[label, amount]], drawn one row per charge so the receipt's length is the number of charges
  const x = 40, w = 260, top = 18, row = 26, n = lines.length, h = 84 + n * row + 86;
  const zig = []; for (let i = 0; i <= 13; i++) zig.push([x + w - i * w / 13, top + h + (i % 2 ? 7 : 0)]);
  const body = [[x, top], [x + w, top], ...zig, [x, top + h]];
  softShadow(body, 4, 5, .12); fill(body, '#fffdf8', {dx: .2, dy: .2, amp: .2}); lid(body, 1.25);
  TXC(x + w/2, top + 26, note.merchant.toUpperCase(), {size: 16, cls: 'mono'});
  TXC(x + w/2, top + 48, note.plan, {size: 14.5, cls: 'lbl', col: '#5a5246'});
  rule([[[x + 16, top + 66], [x + w - 16, top + 66]]], '#cfc4ae', .9);
  lines.forEach(([lab, v], i) => {
    const yy = top + 88 + i * row;
    TXT(x + 18, yy, lab, {size: 13.5, cls: 'mono', col: i === 0 ? INK : '#55565e'});
    TXT(x + w - 18, yy, money(v), {size: 13.5, cls: 'mono', anchor: 'end', col: i === 0 ? INK : '#55565e'});
  });
  const ty = top + 88 + n * row + 4;
  rule([[[x + 16, ty - 8], [x + w - 16, ty - 8]]], INK, .9);
  TXT(x + 18, ty + 26, 'The year', {size: 14.5, cls: 'lbl', col: '#5a5246'});
  TXT(x + w - 18, ty + 34, money(total), {size: 34, cls: 'ser', anchor: 'end'});
  ink(spline([[x + w - 160, ty + 22], [x + w - 80, ty - 2], [x + w - 4, ty + 12], [x + w - 10, ty + 46], [x + w - 120, ty + 50], [x + w - 166, ty + 26]], false), 1.4, {col: FP.red, over: 0});
  return top + h + 20;
}
