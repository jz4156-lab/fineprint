/* Demo 01: the same checkout, standard and with FinePrint. One state drives both pages and the receipt. */
(() => {
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monthly = (startM, day, amounts) => amounts.map((v, i) => [`${months[(startM + i) % 12]} ${day}`, v]);

const SCEN = [
  { id: 'trial', tab: 'Free trial', icon: 'brush', merchant: 'PixelMuse AI', logo: '#8e7cc3', mono: 'PM', url: 'pixelmuse.ai/checkout',
    desc: 'A trial for a penny that turns into a plan on day eight.', title: 'Unlock your HD results',
    plans: {
      a: { label: 'Monthly', small: '$49.99 / mo after trial', big: '$0.01', bigSub: 'today, then $49.99/month after 7 days', go: 'Start trial for $0.01',
           fine: ['By starting your trial you authorise PixelMuse AI to ', 'charge $49.99 every month after your 7-day trial ends on Dec 20', ', until you cancel. Cancel anytime in Account › Billing.'],
           lines: [['Dec 13 TRIAL', .01], ...monthly(11, 20, Array(12).fill(49.99))], when: 'in the first year', ring: 'only today',
           rows: [['Trial ends', 'Sun, Dec 20'], ['Cancel by', 'Dec 19 to pay $0.01'], ['Renews', 'Monthly · automatic']],
           stdToast: 'Charged $0.01. Next charge: $49.99 on Dec 20.', fpToast: 'Saved. FinePrint will remind you on Dec 18.' },
      b: { label: 'Yearly', small: '$399 / yr after trial · save 33%', big: '$0.01', bigSub: 'today, then $399/year after 7 days', go: 'Start trial for $0.01',
           fine: ['By starting your trial you authorise PixelMuse AI to ', 'charge $399.00 every year after your 7-day trial ends on Dec 20', ', until you cancel. Annual plans are not refundable.'],
           lines: [['Dec 13 TRIAL', .01], ['Dec 20 YEAR', 399]], when: 'in the first year', ring: 'only today',
           rows: [['Trial ends', 'Sun, Dec 20'], ['Cancel by', 'Dec 19 to pay $0.01'], ['Renews', 'Yearly · no refunds']],
           stdToast: 'Charged $0.01. Next charge: $399.00 on Dec 20.', fpToast: 'Saved. FinePrint will remind you on Dec 18.' } } },
  { id: 'intro', tab: 'Intro price', icon: 'tv', merchant: 'StreamNest', logo: '#5f7fa8', mono: 'SN', url: 'streamnest.tv/join',
    desc: 'A monthly price that is only the price for three months.', title: 'Start watching tonight',
    plans: {
      a: { label: 'Monthly', small: 'cancel anytime', big: '$14.99', bigSub: 'per month · cancel anytime', go: 'Join StreamNest',
           fine: ['', 'Introductory price for the first 3 months, then $17.99/month', '. Renews automatically each month until cancelled. Prices may change with notice.'],
           lines: [...monthly(11, 13, [14.99, 14.99, 14.99]), ...monthly(2, 13, Array(9).fill(17.99))], when: 'in the first year', ring: 'for 3 months',
           rows: [['Price rises', 'Mar 13 → $17.99'], ['Renews', 'Monthly · automatic'], ['Cancel', 'Account › Plan']],
           stdToast: 'Welcome! $14.99 charged today.', fpToast: 'Saved. FinePrint will flag the price rise on Mar 6.' },
      b: { label: 'Yearly', small: '$149.99 billed once', big: '$149.99', bigSub: 'per year · billed today', go: 'Join StreamNest',
           fine: ['', 'Billed $149.99 today and every year on Dec 13', ' until cancelled. No refunds for partial years.'],
           lines: [['Dec 13 YEAR', 149.99]], when: 'in the first year', ring: 'every Dec 13',
           rows: [['Renews', 'Dec 13, 2027'], ['Cancel by', 'Dec 12, 2027'], ['Refunds', 'None for part years']],
           stdToast: 'Welcome! $149.99 charged today.', fpToast: 'Saved. FinePrint will remind you a week before Dec 13, 2027.' } } },
  { id: 'annual', tab: 'Annual, shown monthly', icon: 'paper', merchant: 'Daily Ledger', logo: '#6c7f62', mono: 'DL', url: 'dailyledger.news/subscribe',
    desc: 'A yearly charge quoted as a small monthly number.', title: 'Read without limits',
    plans: {
      a: { label: 'Annual', small: 'best value', big: '$11.58', bigSub: 'per month, billed annually', go: 'Subscribe',
           fine: ['', 'Billed $139.00 today. Renews every year at the then-current price', ' unless cancelled at least 7 days before renewal. No refunds for partial years.'],
           lines: [['Dec 13 YEAR', 139]], when: 'today, in one charge', ring: 'not what you pay',
           rows: [['Charged today', '$139.00'], ['Renews', 'Dec 13, 2027'], ['Cancel by', 'Dec 6, 2027']],
           stdToast: 'Thanks for subscribing!', fpToast: 'Saved. FinePrint will remind you on Nov 29, 2027.' },
      b: { label: 'Monthly', small: '$15.99 / mo', big: '$15.99', bigSub: 'per month, billed monthly', go: 'Subscribe',
           fine: ['', '$15.99 is charged every month on the 13th', ' until you cancel. Cancel anytime from your account.'],
           lines: monthly(11, 13, Array(12).fill(15.99)), when: 'in the first year', ring: 'every month',
           rows: [['Renews', 'Monthly · automatic'], ['Next charge', 'Jan 13'], ['Cancel', 'Anytime, online']],
           stdToast: 'Thanks for subscribing!', fpToast: 'Saved. FinePrint will remind you before each renewal.' } } },
  { id: 'early', tab: 'Trial that ends early', icon: 'bag', merchant: 'RideClub', logo: '#4f8a72', mono: 'RC', url: 'rideclub.app/join',
    desc: 'A free month that is gone the moment you cancel it.', title: 'Try RideClub free for a month',
    plans: {
      a: { label: 'Monthly', small: '$9.99 / mo after trial', big: 'Free', bigSub: 'for 1 month, then $9.99/month', go: 'Start free month',
           fine: ['Renews at $9.99/month on Jan 13 until you cancel. ', 'If you cancel during your free trial, your membership ends immediately', ' and member benefits stop that day.'],
           lines: [['Dec 13 TRIAL', 0], ...monthly(0, 13, Array(11).fill(9.99))], when: 'in the first year', ring: 'until you cancel',
           rows: [['Trial ends', 'Wed, Jan 13'], ['Cancel early', 'Benefits end that day', 'warn'], ['Keep the month', 'Cancel on Jan 12']],
           stdToast: 'Welcome! Your free month starts today.', fpToast: 'Saved. FinePrint will remind you on Jan 11, so you keep the whole month.' },
      b: { label: 'Yearly', small: '$95.88 / yr after trial', big: 'Free', bigSub: 'for 1 month, then $95.88/year', go: 'Start free month',
           fine: ['Renews at $95.88/year on Jan 13 until you cancel. ', 'If you cancel during your free trial, your membership ends immediately', ' and member benefits stop that day.'],
           lines: [['Dec 13 TRIAL', 0], ['Jan 13 YEAR', 95.88]], when: 'in the first year', ring: 'until you cancel',
           rows: [['Trial ends', 'Wed, Jan 13'], ['Cancel early', 'Benefits end that day', 'warn'], ['Keep the month', 'Cancel on Jan 12']],
           stdToast: 'Welcome! Your free month starts today.', fpToast: 'Saved. FinePrint will remind you on Jan 11, so you keep the whole month.' } } }
];

const st = { s: 0, p: 'a', saved: false };
const $ = id => document.getElementById(id);
const total = p => p.lines.reduce((a, [, v]) => a + v, 0);
const yearMoney = v => money(Math.round(v * 100) / 100);

function pageHTML(side){
  const S = SCEN[st.s], P = S.plans[st.p];
  const plans = ['a', 'b'].map(k => { const q = S.plans[k]; return `<label><input type="radio" name="plan-${side}" value="${k}"${k === st.p ? ' checked' : ''}><b>${q.label}</b><small>${q.small}</small></label>`; }).join('');
  const fine = `${P.fine[0]}<mark>${P.fine[1]}</mark>${P.fine[2]}`;
  const card = side === 'fp' ? `
    <div class="fp-card" aria-label="FinePrint card">
      <div class="hd"><svg viewBox="0 0 30 30" class="mk"></svg>FinePrint<em>● terms found</em></div>
      <div class="pay"><strong>${yearMoney(total(P))}</strong><span>${P.when}</span></div>
      ${P.rows.map(([a, b, c]) => `<div class="row${c ? ' ' + c : ''}"><span>${a}</span><b>${b}</b></div>`).join('')}
      <q>${P.fine[1]}</q>
      <div class="acts"><button type="button" data-act="track" class="${st.saved ? 'on' : ''}">${st.saved ? 'Tracking ✓' : 'Track it'}</button><button type="button" data-act="why">Why this number?</button></div>
    </div>` : '';
  return `<div class="win-bar"><i></i><i></i><i></i><span>${S.url}</span></div>
    <div class="co">
      <div class="brandrow"><span class="logo" style="background:${S.logo}">${S.mono}</span>${S.merchant}</div>
      <h4>${S.title}</h4>
      <div class="big" data-big>${P.big}</div><p class="sub">${P.bigSub}</p>
      <div class="plans">${plans}</div>
      <button class="go" type="button" data-go>${P.go}</button>
      <p class="fine">${fine}</p>
      ${card}
    </div><div class="toast" role="status"></div>`;
}

function toast(win, msg){ const t = win.querySelector('.toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }

function render(focus){
  const S = SCEN[st.s], P = S.plans[st.p];
  $('co-title').textContent = `${S.merchant} · ${S.tab}`;
  $('co-desc').textContent = S.desc;
  for (const side of ['std', 'fp']) $('co-' + side).innerHTML = pageHTML(side);
  document.querySelectorAll('#co-fp .mk').forEach(m => m.innerHTML = art(91, () => ICON.tag(1, 1)));
  // receipt
  const n = P.lines.length;
  let H = 0; const svg = art(500 + st.s * 7 + (st.p === 'b' ? 3 : 0), () => { H = drawReceipt(P.lines, total(P), {merchant: S.merchant, plan: P.label + ' plan'}); });
  const rc = $('rc-art'); rc.setAttribute('viewBox', `0 0 340 ${Math.max(300, H)}`); rc.innerHTML = svg;
  rc.setAttribute('aria-label', `Receipt: ${n} charge${n > 1 ? 's' : ''}, ${yearMoney(total(P))} ${P.when}.`);
  $('rc-note').textContent = n > 1 ? `${n} charges, one line each` : 'one charge, one line';
  refreshDefs();
  requestAnimationFrame(annotate);
  if (focus){ const el = document.querySelector(`#co-${focus} input[value="${st.p}"]`); if (el) el.focus(); }
}

/* the red pen on the FinePrint side: a ring round the headline price and a line under the sentence that matters */
function annotate(){
  const col = document.querySelector('.col.fp'), svg = $('co-anno'); if (!col) return;
  const cr = col.getBoundingClientRect(), P = SCEN[st.s].plans[st.p];
  svg.setAttribute('viewBox', `0 0 ${cr.width} ${cr.height}`);
  const rel = r => ({x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height});
  const big = col.querySelector('[data-big]'), mark = col.querySelector('.fine mark');
  const range = document.createRange(); range.selectNodeContents(big);
  const b = rel(range.getBoundingClientRect()), rects = [...mark.getClientRects()].map(rel);
  svg.innerHTML = art(77 + st.s, () => {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2 + 1, rx = b.w / 2 + 14, ry = b.h / 2 + 9;
    ink(spline([[cx - rx, cy + 2], [cx - rx * .4, cy - ry], [cx + rx * .7, cy - ry * .9], [cx + rx, cy + 1], [cx + rx * .3, cy + ry], [cx - rx * .8, cy + ry * .7], [cx - rx - 2, cy - 4]], false), 1.6, {col: FP.red, over: 0});
    TXT(cx + rx + 10, cy - 4, P.ring, {size: 19, col: FP.red});
    for (const r of rects) ink([[r.x - 1, r.y + r.h + 1], [r.x + r.w / 2, r.y + r.h + 2.2], [r.x + r.w + 1, r.y + r.h + .6]], 1.3, {col: FP.red, over: 1});
  }, .5);
  refreshDefs();
}

function tabs(){
  const host = $('co-tabs');
  host.innerHTML = SCEN.map((s, i) => `<button role="tab" type="button" aria-selected="${i === st.s}" data-i="${i}"><svg viewBox="0 0 30 30"></svg>${s.tab}</button>`).join('');
  host.querySelectorAll('svg').forEach((g, i) => g.innerHTML = art(300 + i, () => ICON[SCEN[i].icon](1, 1)));
  host.onclick = e => { const b = e.target.closest('button'); if (!b) return; st.s = +b.dataset.i; st.p = 'a'; st.saved = false; host.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', x === b)); render(); };
}

document.addEventListener('change', e => {
  const m = e.target.name && e.target.name.match(/^plan-(std|fp)$/); if (!m) return;
  st.p = e.target.value; st.saved = false; render(m[1]);
});
document.addEventListener('click', e => {
  const go = e.target.closest('#co-std [data-go], #co-fp [data-go]');
  if (go){ const side = go.closest('.win').id === 'co-std' ? 'std' : 'fp', P = SCEN[st.s].plans[st.p];
    if (side === 'fp') st.saved = true;
    if (side === 'fp'){ render(); toast($('co-fp'), P.fpToast); } else toast($('co-std'), P.stdToast); return; }
  const a = e.target.closest('#co-fp [data-act]'); if (!a) return;
  const P = SCEN[st.s].plans[st.p];
  if (a.dataset.act === 'track'){ st.saved = !st.saved; render(); if (st.saved) toast($('co-fp'), P.fpToast); }
  else toast($('co-fp'), `${P.lines.length} charge${P.lines.length > 1 ? 's' : ''} add up to ${yearMoney(total(P))}. See the receipt.`);
});
let rz; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(annotate); });

window.addEventListener('DOMContentLoaded', () => {
  tabs(); render();
  // hero and brand mark
  $('hero-art').innerHTML = art(2026, drawHero, .3);
  $('brandmark').innerHTML = art(7, drawBrandmark);
  refreshDefs();
  if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(annotate));
});
})();
