/* Demo 02: cut the string. Each tracked plan hangs from the rail as a paper tag on a pendulum.
   Drag across a string to cut it: the top end springs up, the tag falls into the basket. Nothing is cancelled
   until the sheet is confirmed, and every step can be undone. */
(() => {
const SUBS = [
  { id: 'pm', name: 'PixelMuse AI', icon: 'brush', price: 49.99, per: 'mo', when: 'Trial ends Dec 15', ends: 'Dec 15', lastDay: 'Dec 14', early: true, urgent: true, ring: '#c9b8e6', L: 150 },
  { id: 'sn', name: 'StreamNest', icon: 'tv', price: 14.99, per: 'mo', when: 'Renews Dec 21', ends: 'Dec 21', ring: '#bcccdb', L: 250 },
  { id: 'cb', name: 'Cloudbox', icon: 'cloud', price: 2.99, per: 'mo', when: 'Renews Dec 28', ends: 'Dec 28', ring: '#d8e4ee', L: 118 },
  { id: 'fp', name: 'FitPulse', icon: 'dumbbell', price: 29.99, per: 'mo', when: 'Renews Jan 2', ends: 'Jan 2', ring: '#e8b4a6', L: 205 },
  { id: 'wd', name: 'Wordly', icon: 'book', price: 12.99, per: 'mo', when: 'Renews Jan 9', ends: 'Jan 9', ring: '#a0cab4', L: 160 },
  { id: 'dl', name: 'Daily Ledger', icon: 'paper', price: 139, per: 'yr', when: 'Renews Mar 4', ends: 'Mar 4', ring: '#9aad7b', L: 232 }
];
/* two layouts: one rail of six on wide screens, two rails of three on phones */
const LAYS = {
  wide: { w: 1040, h: 610, rails: [[46, 994, 46]], ax: i => 105 + i * 166, ay: () => 46, Ls: [150, 250, 118, 205, 160, 232], basket: { cx: 520, top: 478, w: 580, h: 96 }, span: 420 },
  narrow: { w: 520, h: 790, rails: [[30, 490, 46], [30, 490, 352]], ax: i => 95 + (i % 3) * 165, ay: i => i < 3 ? 46 : 352, Ls: [112, 168, 92, 150, 118, 160], basket: { cx: 260, top: 664, w: 450, h: 96 }, span: 300 }
};
const narrowQ = matchMedia('(max-width: 640px)');
let LAY, BASKET;
const G = 2200, NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const yearOf = s => s.per === 'yr' ? s.price : s.price * 12, monthOf = s => s.per === 'yr' ? s.price / 12 : s.price;
const fmt = v => money(Math.round(v * 100) / 100);
const el = (tag, attrs = {}, html = '') => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (html) e.innerHTML = html; return e; };
const ease = t => 1 - Math.pow(1 - t, 3), back = t => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

let svg, L = {}, items = {}, when = 'renewal', last = null, hintGone = false, bk;
const anims = new Set();
const tween = (dur, fn, done) => { const a = { t0: performance.now(), dur, fn, done }; anims.add(a); return a; };

/* ---------- drawing ---------- */
const tagArt = (s, seed) => art(seed, () => {
  drawTag(s);
  raw(`<path class="focus" d="${pathOf(tagShape(TAG_W + 12, TAG_H + 12).map(([x, y]) => [x, y - 6]))}Z" fill="none" stroke="${FP.red}" stroke-width="2" stroke-dasharray="5 4"/>`);
});
const strArt = (a, b, seed, knot) => art(seed, () => {
  ink([[0, a], [.7, (a + b) / 2], [0, b]], 1.2, {over: 0});
  if (knot){ ink([[-4, b - 7], [0, b - 2], [4, b - 7]], 1, {over: 0}); }
  else rule([[[-2.5, b], [2.5, b + 1.5]]], INK, 1.1);   // a clean cut end
});
const anchorX = i => LAY.ax(i), railY = i => LAY.ay(i);

function build(){
  LAY = narrowQ.matches ? LAYS.narrow : LAYS.wide; BASKET = LAY.basket;
  svg = $('stage-svg'); svg.innerHTML = ''; svg.setAttribute('viewBox', `0 0 ${LAY.w} ${LAY.h}`);
  for (const k of ['rail', 'bk', 'hang', 'fx', 'hint']) svg.append(L[k] = el('g', {class: 'l-' + k}));
  for (const k of ['back', 'basket', 'front']) L.bk.append(L[k] = el('g', {class: 'l-' + k}));
  bk = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, landed: 0 };
  L.front.setAttribute('pointer-events', 'none'); L.fx.setAttribute('pointer-events', 'none'); L.hint.setAttribute('pointer-events', 'none');
  L.rail.innerHTML = art(11, () => LAY.rails.forEach(([a, b, y]) => drawRail(a, b, y)));
  L.back.innerHTML = art(12, () => drawBasketBack(BASKET.cx, BASKET.top, BASKET.w, BASKET.h));
  L.front.innerHTML = art(13, () => drawBasketFront(BASKET.cx, BASKET.top, BASKET.w, BASKET.h));
  L.trail = el('path', {fill: 'none', stroke: FP.red, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .85}); L.fx.append(L.trail);
  if (!hintGone) L.hint.innerHTML = art(14, () => {
    const wide = LAY === LAYS.wide, R = FP.red;
    if (wide){
      TXT(40, 322, 'drag across a', {size: 21, col: R}); TXT(40, 344, 'string to cut it', {size: 21, col: R});
      ink(bend([150, 304], [196, 232], [258, 228]), 1.3, {col: R, over: 0}); ink([[249, 221], [259, 228], [250, 236]], 1.3, {col: R, over: 0});
      for (let x = 244; x < 300; x += 12) ink([[x, 196], [x + 6, 195]], 1.4, {col: R, over: 0});
    } else {
      TXT(352, 268, 'drag across a', {size: 21, col: R}); TXT(352, 290, 'string to cut it', {size: 21, col: R});
      ink(bend([356, 250], [360, 156], [272, 152]), 1.3, {col: R, over: 0}); ink([[281, 145], [271, 152], [281, 159]], 1.3, {col: R, over: 0});
      for (let x = 236; x < 290; x += 12) ink([[x, 126], [x + 6, 125]], 1.4, {col: R, over: 0});
    }
  }, .4);
  SUBS.forEach((s, i) => { items[s.id] = { s, i, L: LAY.Ls[i], state: 'hang', th: (i % 2 ? .05 : -.04), om: 0, ph: i * 1.7 }; hang(items[s.id]); });
  refreshDefs(); totals(); basketUI();
}

function hang(it, kick = 0){
  const { s, i } = it, g = el('g', {class: 'hang'});
  g.append(el('g', {class: 'str'}, strArt(0, it.L, 40 + i, true)));
  const t = el('g', {class: 'tagbtn', tabindex: 0, role: 'button', 'aria-label': `${s.name}, ${fmt(s.price)} a ${s.per === 'yr' ? 'year' : 'month'}, ${s.when}. Press Delete to cut its string.`, transform: `translate(0 ${it.L})`}, tagArt(s, 60 + i));
  t.addEventListener('keydown', e => { if (['Delete', 'Backspace', 'Enter', ' '].includes(e.key)){ e.preventDefault(); cut(it, .5); } });
  g.append(t); L.hang.append(g);
  it.g = g; it.state = 'hang'; it.om += kick; place(it);
}
const place = it => it.g.setAttribute('transform', `translate(${anchorX(it.i)} ${railY(it.i)}) rotate(${(it.th * 180 / Math.PI).toFixed(2)})`);
const holeOf = it => [anchorX(it.i) - it.L * Math.sin(it.th), railY(it.i) + it.L * Math.cos(it.th)];

/* ---------- cutting ---------- */
function cut(it, t){
  if (it.state !== 'hang') return;
  t = Math.min(.88, Math.max(.12, t));
  const { s, i } = it, ax = anchorX(i), ay = railY(i), d0 = t * it.L, th = it.th, deg = th * 180 / Math.PI;
  it.g.remove(); it.state = 'fall';
  if (!hintGone){ hintGone = true; const h = L.hint; tween(400, k => h.setAttribute('opacity', 1 - k), () => h.innerHTML = ''); }
  // the top end springs back up to the rail
  const stub = el('g', {transform: `translate(${ax} ${ay}) rotate(${deg})`}); const sIn = el('g', {}, strArt(0, d0, 80 + i, false)); stub.append(sIn); L.hang.append(stub);
  tween(reduce ? 1 : 650, k => { const y = 1 - .82 * back(Math.min(1, k * 1.25)); sIn.setAttribute('transform', `scale(1 ${Math.max(.05, y).toFixed(3)})`); stub.setAttribute('opacity', k < .6 ? 1 : (1 - k) / .4); }, () => stub.remove());
  // the tag falls on an arc aimed at its slot, shrinking as it goes; the basket slides underneath to catch it
  const hx = ax - it.L * Math.sin(th), hy = ay + it.L * Math.cos(th), rest = it.L - d0;
  const f = el('g'), fs = el('g', {}, strArt(-rest, 0, 90 + i, true)); f.append(fs); f.append(el('g', {}, tagArt(s, 60 + i)));
  L.basket.append(f); refreshDefs();
  it.g = f; it.order = performance.now(); it.jit = (Math.random() - .5) * 16;
  const n = slotCount(), sl = slotOf(order().indexOf(it), n), maxShift = (LAY.w - BASKET.w) / 2 + BASKET.w * .3;   // it may run part-way off the edge to make the catch
  bk.tx = Math.max(-maxShift, Math.min(maxShift, hx - sl.x));
  reslot();
  const dist = Math.max(40, sl.y - hy), T = reduce ? .05 : Math.min(.72, Math.max(.4, Math.sqrt(2 * dist / G) * 1.15)), vy0 = (dist - .5 * G * T * T) / T;
  const a0 = th * 180 / Math.PI, t0 = performance.now(), wob = (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 6);
  it.pos = { x: hx - bk.x, y: hy - bk.y, a: a0, s: 1 };
  const fall = { t0, dur: 1e9, fn(){}, step(){
    const t = Math.min(T, (performance.now() - t0) / 1000), u = t / T, idx = order().indexOf(it), m = slotCount(), tg = slotOf(Math.max(0, idx), m);
    const wx = hx + ((tg.x + bk.x) - hx) * (u * u * (3 - 2 * u)), wy = hy + vy0 * t + .5 * G * t * t;
    it.pos.x = wx - bk.x; it.pos.y = wy + (tg.y - sl.y) * u - bk.y; it.pos.s = 1 - .54 * ease(u); it.pos.a = a0 + (it.jit - a0) * ease(u) + wob * Math.sin(u * Math.PI);
    fs.setAttribute('opacity', Math.max(0, 1 - u * 3.5).toFixed(2)); setPos(it);
    if (u >= 1){ anims.delete(fall); land(it, fs); }
  } };
  anims.add(fall);
  totals(); basketUI(); announce(`${s.name} dropped into the cancel basket.`);
}
function land(it, fs){
  fs.remove(); const g = it.g; it.state = 'basket';
  g.setAttribute('class', 'in-basket'); g.setAttribute('tabindex', 0); g.setAttribute('role', 'button');
  g.setAttribute('aria-label', `${it.s.name} is in the cancel basket. Press Enter to hang it back.`);
  g.addEventListener('click', () => restore(it));
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); restore(it); } });
  bk.vy += 170; bk.landed = performance.now();          // the basket gives a little under the weight
  const p0 = { ...it.pos }; tween(reduce ? 1 : 260, q => { it.pos.y = p0.y - 7 * Math.sin(q * Math.PI); setPos(it); });
  basketUI();
}
const setPos = it => it.g.setAttribute('transform', `translate(${it.pos.x.toFixed(1)} ${it.pos.y.toFixed(1)}) rotate(${it.pos.a.toFixed(1)}) scale(${it.pos.s.toFixed(3)})`);
function slotOf(k, n){ const span = Math.min(LAY.span, (n - 1) * 86), x = BASKET.cx - span / 2 + (n > 1 ? k * span / (n - 1) : 0); return { x, y: BASKET.top - 30 + (k % 2) * 6 }; }
const order = () => Object.values(items).filter(it => it.state === 'basket' || it.state === 'fall').sort((a, b) => a.i - b.i);   // slots follow the rail, so a tag lands below where it hung
const slotCount = () => order().length;
function reslot(dur = 360){
  const inB = order();
  inB.forEach((it, k) => {
    if (it.state !== 'basket') return;
    const p0 = { ...it.pos }, sl = slotOf(k, inB.length), p1 = { x: sl.x, y: sl.y, a: it.jit, s: .46 };
    tween(reduce ? 1 : dur, q => { const e = back(q); for (const key of ['x', 'y', 'a', 's']) it.pos[key] = p0[key] + (p1[key] - p0[key]) * e; setPos(it); });
  });
}

function restore(it){
  if (it.state !== 'basket') return;
  it.state = 'rising'; it.order = null; const g = it.g; it.pos.x += bk.x; it.pos.y += bk.y; const p0 = { ...it.pos }, p1 = { x: anchorX(it.i), y: railY(it.i) + it.L, a: 0, s: 1 };
  L.hang.append(g); g.style.pointerEvents = 'none';
  tween(reduce ? 1 : 560, q => { const e = ease(q); for (const k of ['x', 'y', 'a', 's']) it.pos[k] = p0[k] + (p1[k] - p0[k]) * e; setPos(it); },
    () => { g.remove(); it.th = 0; it.om = 0; hang(it, .9); const str = it.g.querySelector('.str'); tween(300, k => str.setAttribute('opacity', k)); refreshDefs(); reslot(); totals(); basketUI(); });
  reslot(); totals(); basketUI(); announce(`${it.s.name} is back on the rail.`);
}

/* ---------- basket, sheet and toast ---------- */
const inBasket = () => Object.values(items).filter(it => it.state === 'basket' || it.state === 'fall').map(it => it.s);
function totals(){
  const live = Object.values(items).filter(it => it.state !== 'gone').map(it => it.s);
  const m = live.reduce((a, s) => a + monthOf(s), 0);
  $('rope-tot').innerHTML = `<b>${fmt(m)}</b> a month · <b>${live.length}</b> active · ${fmt(m * 12)} a year`;
  $('rope-reset').hidden = Object.values(items).every(it => it.state === 'hang');
}
function basketUI(){
  const b = inBasket(), n = b.length, save = b.reduce((a, s) => a + yearOf(s), 0);
  $('bk-title').textContent = n ? `${n} plan${n > 1 ? 's' : ''} to cancel` : 'Cancel basket';
  $('bk-sub').textContent = n ? `saves ${fmt(save)} a year` : 'Cut a string to drop a plan in here';
  $('bk-go').disabled = !n;
}
function sheetText(){
  const b = inBasket(), n = b.length, save = b.reduce((a, s) => a + yearOf(s), 0);
  $('sh-title').textContent = `Cancel ${n} plan${n > 1 ? 's' : ''}?`;
  const dates = b.slice(0, 2).map(s => `${s.name} on ${s.ends}`).join(', ') + (n > 2 ? `, and ${n - 2} more` : '');
  const early = b.filter(s => s.early), en = early.map(s => s.name).join(' and ');
  $('sh-text').innerHTML = when === 'renewal'
    ? `You'd save <b>${fmt(save)}</b> a year. Each plan keeps running until it renews: ${dates}.`
      + (early.length ? `<span class="early">${en} ends the moment you cancel, so FinePrint cancels it for you on ${early[0].lastDay}, the day before the charge.</span>` : '')
    : `You'd save <b>${fmt(save)}</b> a year. They end right now, so any time you already paid for is lost.`
      + (early.length ? `<span class="early">${en}: the free days go too. Its terms end the trial the moment you cancel.</span>` : '');
  $('sh-go').textContent = `Cancel ${when === 'renewal' ? 'at renewal' : 'today'} · ${n}`;
  document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.when === when));
  $('sh-minis').innerHTML = b.slice(0, 5).map(s => `<svg viewBox="0 0 50 54">${art(200 + SUBS.indexOf(s), () => { const r = rrect(5, 6, 40, 40, 11); softShadow(r, 2, 3, .14); wash(r, s.ring); lid(r, 1.2); ICON[s.icon](11, 11); })}</svg>`).join('');
  refreshDefs();
}
function openSheet(){ sheetText(); $('sheet-wrap').classList.add('open'); setTimeout(() => $('sh-go').focus({preventScroll: true}), 50); }
function closeSheet(){ $('sheet-wrap').classList.remove('open'); $('bk-go').focus({preventScroll: true}); }
function confirm(){
  const its = Object.values(items).filter(it => it.state === 'basket'); if (!its.length) return closeSheet();
  const save = its.reduce((a, it) => a + yearOf(it.s), 0), mode = when;
  $('sheet-wrap').classList.remove('open');
  for (const it of its){ it.state = 'gone'; const g = it.g, p0 = { ...it.pos }; g.style.pointerEvents = 'none';
    tween(reduce ? 1 : 520, q => { it.pos.y = p0.y + 40 * ease(q); it.pos.s = p0.s * (1 - .4 * q); setPos(it); g.setAttribute('opacity', 1 - q); }, () => g.remove()); }
  last = { its, mode };
  totals(); basketUI();
  $('rt-a').textContent = `${its.length} subscription${its.length > 1 ? 's' : ''} cancelled${mode === 'renewal' ? ' at renewal' : ''}`;
  $('rt-b').textContent = `Saving ${fmt(save)} a year`;
  const t = $('rtoast'); t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 6000);
  announce(`${its.length} cancelled. Saving ${fmt(save)} a year.`);
}
function undo(){
  if (!last) return; $('rtoast').classList.remove('show');
  for (const it of last.its){ it.g.remove(); const g = el('g', {class: 'in-basket', tabindex: 0, role: 'button', 'aria-label': `${it.s.name} is in the cancel basket. Press Enter to hang it back.`}, tagArt(it.s, 60 + it.i));
    g.addEventListener('click', () => restore(it)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); restore(it); } });
    L.basket.append(g); it.g = g; it.state = 'basket'; it.pos = { ...it.pos, y: it.pos.y - 40, s: .46 }; setPos(it); }
  last = null; refreshDefs(); reslot(); totals(); basketUI();
}
function resetAll(){ anims.clear(); items = {}; last = null; $('rtoast').classList.remove('show'); build(); }
let live; const announce = m => { if (!live){ live = document.createElement('div'); live.setAttribute('aria-live', 'polite'); live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; $('rope').append(live); } live.textContent = m; };

/* ---------- pointer: the knife ---------- */
let down = false, prev = null, trail = [];
const toSvg = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
function hit(a, b, c, d){ // segment a-b against c-d, returns t along c-d or null
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-6) return null;
  const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den, t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  return (t >= 0 && t <= 1 && u >= 0 && u <= 1) ? u : null;
}
function onDown(e){ if (e.button > 0 || e.target.closest('.in-basket')) return; down = true; prev = toSvg(e); trail = [[...prev, performance.now()]]; }
function onMove(e){
  if (!down) return; const p = toSvg(e);
  for (const it of Object.values(items)){ if (it.state !== 'hang') continue; const u = hit(prev, p, [anchorX(it.i), railY(it.i)], holeOf(it)); if (u != null && u > .04) cut(it, u); }
  trail.push([...p, performance.now()]); prev = p;
}
const onUp = () => { down = false; prev = null; };

/* ---------- the loop ---------- */
let tPrev = performance.now(), visible = true;
function frame(now){
  const dt = Math.min(.033, (now - tPrev) / 1000); tPrev = now;
  if (visible){
    for (const it of Object.values(items)){ if (it.state !== 'hang') continue;
      const wind = reduce ? 0 : .28 * Math.sin(now / 1000 * .9 + it.ph) + .1 * Math.sin(now / 1000 * 1.7 + it.ph * 2);
      it.om += (-(G / it.L) * Math.sin(it.th) - 1.6 * it.om + wind) * dt; it.th += it.om * dt; place(it); }
    for (const a of [...anims]){ if (a.step){ a.step(dt); continue; } const k = Math.min(1, (now - a.t0) / a.dur); a.fn(k); if (k >= 1){ anims.delete(a); a.done && a.done(); } }
    if (bk){ const falling = Object.values(items).some(it => it.state === 'fall');
      if (!falling && now - bk.landed > 380) bk.tx = 0;
      bk.vx += (90 * (bk.tx - bk.x) - 15 * bk.vx) * dt; bk.x += bk.vx * dt;
      bk.vy += (-420 * bk.y - 16 * bk.vy) * dt; bk.y += bk.vy * dt;
      L.bk.setAttribute('transform', `translate(${bk.x.toFixed(1)} ${bk.y.toFixed(1)})`); }
    trail = trail.filter(p => now - p[2] < 200);
    L.trail.setAttribute('d', trail.length > 1 ? 'M' + trail.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') : '');
  }
  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', () => {
  build();
  const st = $('stage');
  st.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  $('bk-go').addEventListener('click', openSheet);
  $('sh-later').addEventListener('click', closeSheet);
  $('sh-go').addEventListener('click', confirm);
  $('sheet-wrap').addEventListener('click', e => { if (e.target.id === 'sheet-wrap') closeSheet(); });
  $('sheet-wrap').addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { when = b.dataset.when; sheetText(); }));
  $('rt-undo').addEventListener('click', undo);
  $('rope-reset').addEventListener('click', resetAll);
  narrowQ.addEventListener('change', resetAll);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(st);
  requestAnimationFrame(frame);
});
})();
