import * as L from './logic.js';

// Small helpers: build elements without innerHTML, and keep data on this device only.
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && !k.includes('-') ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
const app = document.getElementById('app');
// Leave out empty parts, which the browser would otherwise print as the word "null".
{ const put = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function (...k) { put.call(this, ...k.filter((x) => x != null && x !== false)); }; }
const load = (key, fallback) => { try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return fallback; } };
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } };
const field = (label, input) => el('label', {}, label, input);
const KEY = 'phir-kya-hua', day = () => L.dayOf(); let s = load(KEY, L.fresh()); const put = (n) => { s = n; save(KEY, s); };
const ago = (n) => (n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`), when = (p) => { const w = L.wait(p, day()); return w > 1 ? `Call in ${w} days` : w === 1 ? 'Call tomorrow' : w === 0 ? 'Call today' : 'Waiting for your call'; };
function plant(c, p, h = L.health(p, day())) {
  c.width = 140; c.height = 170; const g = c.getContext('2d'), X = 70, droop = (1 - h) * 1.25, green = `hsl(${40 + h * 85} ${30 + h * 22}% ${36 + (1 - h) * 12}%)`;
  g.fillStyle = '#b4502d'; g.beginPath(); g.moveTo(42, 128); g.lineTo(98, 128); g.lineTo(90, 170); g.lineTo(50, 170); g.fill(); g.fillStyle = '#c9683f'; g.fillRect(38, 120, 64, 13); g.lineCap = 'round';
  const stem = (a, len, tip) => { let x = X, y = 121, d = a; g.strokeStyle = green; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); const pts = []; for (let i = 0; i < 12; i++) { d += Math.sign(a || 0.3) * droop * 0.19; x += Math.sin(d) * (len / 12); y -= Math.cos(d) * (len / 12); g.lineTo(x, y); pts.push([x, y, d]); } g.stroke(); tip(x, y, d, pts); };
  const leaf = (x, y, d, k, c2 = green) => { g.save(); g.translate(x, y); g.rotate(d); g.fillStyle = c2; g.beginPath(); g.ellipse(0, -k / 2, k * 0.33, k * 0.62, 0, 0, 7); g.fill(); g.restore(); }, leaves = (pts, k) => { for (const i of [3, 5, 7, 9]) { const [x, y, d] = pts[i]; leaf(x, y, d + 1.1 + droop * 0.6, k); leaf(x, y, d - 1.1 - droop * 0.6, k); } }, flower = (x, y, n, k, a, b) => { const z = 0.45 + h * 0.55; for (let i = 0; i < n; i++) leaf(x, y, (i / n) * Math.PI * 2, k * z, h > 0.2 ? a : '#9a7a52'); g.fillStyle = b; g.beginPath(); g.arc(x, y, k * 0.36 * z, 0, 7); g.fill(); };
  if (p.plant === 'cactus') { g.fillStyle = green; g.save(); g.translate(X, 122); g.rotate(droop * 0.4); g.beginPath(); g.roundRect(-15, -80, 30, 84, 15); g.roundRect(-36, -56, 14, 34, 7); g.roundRect(-34, -32, 24, 12, 6); g.roundRect(22, -66, 14, 34, 7); g.roundRect(10, -42, 24, 12, 6); g.fill(); g.restore(); if (h > 0.5) flower(X + droop * 28, 40, 6, 13, '#e0578a', '#ffd23f'); return; }
  if (p.plant === 'tulsi') for (const a of [-0.5, -0.2, 0.2, 0.5]) stem(a, 78, (x, y, d, pts) => { leaves(pts, 15); if (h > 0.5) for (let i = 0; i < 4; i++) { g.fillStyle = '#8a5ea8'; g.fillRect(x - 2, y - i * 5, 4, 3); } });
  else if (p.plant === 'marigold') for (const a of [-0.45, 0, 0.45]) stem(a, 66, (x, y, d, pts) => { leaves(pts, 11); flower(x, y, 10, 15, '#f08a1d', '#ffb52e'); });
  else if (p.plant === 'sunflower') stem(0.05, 84 - droop * 34, (x, y, d, pts) => { leaves(pts, 19); flower(x, y, 14, 24, '#f7c325', '#5b3a22'); });
  else for (const a of [-0.35, 0.3]) stem(a, 74, (x, y, d, pts) => { leaves(pts, 13); flower(x, y, 7, 16, '#d8385e', '#a51d43'); });
}
function home() {
  const who = L.order(s, day()), pots = who.map((p) => { const c = el('canvas', { 'aria-hidden': 'true' }); plant(c, p); return el('button', { onclick: () => person(p.id) }, c, el('b', {}, p.name), el('span', {}, when(p))); }), n = el('input', { maxLength: 40, required: true, placeholder: 'Nani', autocomplete: 'off' }), ph = el('input', { type: 'tel', placeholder: 'Optional, for one-tap calling', autocomplete: 'off' }), ev = el('select', {}, Object.entries(L.OFTEN).map(([v, t]) => el('option', { value: v }, t))), err = el('p', { className: 'err', role: 'alert' }); ev.value = '7';
  const form = el('form', { className: 'addbox', onsubmit: (e) => { e.preventDefault(); try { put(L.add(s, { name: n.value, phone: ph.value, every: ev.value, day: day() })); home(); } catch (x) { err.textContent = x.message; } } }, el('h2', {}, who.length ? 'Plant another' : 'Plant your first pot'), field('Who do you want to call more?', n), field('Phone', ph), field('How often?', ev), err, el('button', {}, 'Plant'));
  app.replaceChildren(el('header', {}, el('h1', {}, 'Phir Kya Hua?'), el('p', {}, 'Everyone here is a plant. A call waters them. Ask one good question, then ask “and then what happened?”')), who.length ? el('div', { id: 'sill' }, pots) : null, form, el('p', {}, 'Names, numbers and stories stay on this device. Clearing your browser data deletes them.')); scrollTo(0, 0);
}
function person(id, skip = 0) {
  const p = s.people.find((x) => x.id === id), q = L.question(p, skip), c = el('canvas', { id: 'big', 'aria-hidden': 'true' }), last = p.stories.at(-1), story = el('textarea', { rows: 4, maxLength: 600, placeholder: 'She jumped off the school wall and landed on the headmaster.' });
  app.replaceChildren(el('div', {}, el('button', { className: 'plain', onclick: home }, 'Back to the window')), el('div', { className: 'row' }, c, el('div', {}, el('h1', {}, p.name), el('p', {}, when(p) + '.'))),
    last ? el('p', {}, `Last time you heard: “${last.text}” Ask how that ended.`) : null, el('div', {}, el('p', {}, 'Ask this today:'), el('blockquote', {}, L.ASKS[q]), el('button', { className: 'plain', onclick: () => person(id, skip + 1) }, 'A different question')), p.phone ? el('div', {}, el('a', { className: 'call', href: 'tel:' + p.phone }, `Call ${p.name}`)) : null,
    el('form', { onsubmit: (e) => { e.preventDefault(); put(L.called(s, id, { day: day(), ask: q, story: story.value })); person(id); scrollTo(0, 0); } }, field('What did they tell you? (optional)', story), el('button', {}, 'We talked! Water the plant')),
    p.stories.length ? el('div', {}, el('h2', {}, 'Their stories'), el('ul', { id: 'stories' }, [...p.stories].reverse().map((x) => el('li', {}, el('small', {}, `${L.ASKS[x.ask]} (${ago(day() - x.day)})`), x.text)))) : null, removal(p)); plant(c, p); scrollTo(0, 0);
}
function removal(p) { const b = el('button', { className: 'plain', onclick: () => { if (b.dataset.sure) { put(L.remove(s, p.id)); home(); } else { b.dataset.sure = 1; b.textContent = `Tap again to remove ${p.name} and all their stories`; } } }, `Remove ${p.name}`); return b; }
home();
