import { T } from './i18n.js?v=1798511673057';
import { readLink, FIELDS, DOORS, doorOf } from './link.js?v=1798511673057';

const $ = id => document.getElementById(id), P = $('player'), V = $('pVideo'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const base = new URL('..', import.meta.url).href;
let lang = document.documentElement.lang in T ? document.documentElement.lang : 'en';
let me = readLink(location.hash);
let D = { works: [], credits: [], whatsapp: '213780049624' }, feed = [], filter = 'all', all = false, list = [], cur = -1, city = null;
const t = (k, v = {}) => String(T[lang][k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
const pickL = o => typeof o === 'string' ? o : (o && (o[lang] || o.en || o.fr || o.ar)) || '';
const wa = (kind, v = {}) => { const k = kind === 'like' ? (me ? 'waLikeMe' : 'waLike') : kind === 'svc' ? (me ? 'waSvcMe' : 'waSvc') : (me ? 'waMe' : 'wa'); return `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t(k, { name: me?.name, ...v }))}`; };
const bust = document.querySelector('meta[name=version]')?.content || '';
const get = async f => (await fetch(base + f + (bust ? '?v=' + bust : ''), { cache: 'no-cache' })).json();
async function fresh() { // a browser may hold the page of a moment ago: take the new one, once
  try {
    const u = new URL(location.href); if (u.searchParams.has('r')) { u.searchParams.delete('r'); history.replaceState(history.state, '', u); return; } if (/^(127|localhost)/.test(location.hostname)) return;
    const { v } = await (await fetch(base + 'data/version.json', { cache: 'no-store' })).json(); if (!v || !bust || v === bust || sessionStorage.getItem('wava-r') === v) return;
    sessionStorage.setItem('wava-r', v); u.searchParams.set('r', v); location.replace(u); await new Promise(() => { });
  } catch { }
}

/* ---------- words ---------- */
function words() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => { const k = e.dataset.t; e.textContent = k === 'h1' && me ? t('h1me', { name: me.name }) : k === 'sub' && me ? (T[lang].me[me.sector] || T[lang].me.all) : t(k); });
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('exit').setAttribute('aria-label', t('exit')); $('pClose').setAttribute('aria-label', t('close'));
  document.title = me ? `WAVA × ${me.name}` : 'WAVA Production, content marketing and video';
  chips(); grid(); strip(); services(); roll(); links(); if (city) { slotsData.forEach((s, i) => s.draw && city.redraw(i)); card(); } if (cur >= 0) say();
}
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem('wava-lang', lang); } catch { } words(); });

/* ---------- the work ---------- */
const who = w => typeof w.client === 'string' ? w.client : pickL(w.client); const reel = w => [w, ...(w.more || [])], at = f => (f.at ? `/${f.at}/` : `${base}media/`) + f.id, films = L => L.reduce((n, w) => n + reel(w).length, 0); // a client: the best film first, then the others
const inSector = (w, s) => s === 'all' || (w.sectors || []).includes(s);
function chips() {
  const box = $('filters'), n = s => films(D.works.filter(w => inSector(w, s))), have = FIELDS.filter(n);
  box.replaceChildren(...['all', ...have].map(s => { const b = el('button', '', t(s)); b.type = 'button'; b.append(el('small', '', n(s))); b.setAttribute('aria-pressed', s === filter); b.onclick = () => choose(s); return b; })); box.hidden = have.length < 2;
}
function choose(s, go) {
  filter = s; all = false; chips(); grid(); const b = $('filters').querySelector('[aria-pressed=true]'), box = $('filters'); if (b) box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: calm || go ? 'auto' : 'smooth' });
  if (go) scrollTo({ top: scrollY + $('work').querySelector('h2').getBoundingClientRect().top - 92, behavior: 'instant' }); else if (!me) history.replaceState(history.state, '', s === 'all' ? location.pathname + location.search : '#' + doorOf(s));
}
function grid() {
  list = D.works.filter(w => inSector(w, filter)); if (filter === 'all' && me && !['all', 'agency'].includes(me.sector)) list = [...list.filter(w => inSector(w, me.sector)), ...list.filter(w => !inSector(w, me.sector))];
  let cells = 0; const first = list.filter(w => (cells += w.w > w.h ? 2 : 1) <= 12), show = all || list.length - first.length < 2 ? list : first;
  $('grid').replaceChildren(...show.map((w, i) => {
    const b = el('button', 'work' + (w.w > w.h ? ' wide' : '')); b.type = 'button'; b.setAttribute('aria-label', `${t('play')}: ${pickL(w.title)}, ${who(w)}`);
    const s = el('span', 'shot'), im = el('img'); im.src = at(w) + '.jpg'; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = w.w; im.height = w.h; s.append(im, el('i'));
    b.append(s, el('span', 't', pickL(w.title)), el('span', 'c', w.more?.length ? `${who(w)}${lang === 'ar' ? '،' : ','} ${T[lang].films(reel(w).length)}` : who(w))); b.onclick = () => open(i); b.loop = w.loop === false ? '' : at(w) + '-loop.mp4'; b.shot = s; return b;
  })); living();
  const m = $('more'); m.hidden = show.length === list.length; m.firstElementChild.textContent = t('more', { n: films(list) }); m.firstElementChild.onclick = () => { all = true; grid(); };
}
/* covers that move: under the mouse, or in the middle of the phone */
const awake = new Map(), touch = matchMedia('(hover: none)').matches; let middle = null;
function wake(b) {
  if (awake.has(b) || !b.loop || calm || P.open || navigator.connection?.saveData) return; const v = el('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.disableRemotePlayback = true; v.tabIndex = -1; v.src = b.loop;
  v.onplaying = () => v.classList.add('on'); b.shot.insertBefore(v, b.shot.lastChild); awake.set(b, v); const p = v.play(); if (p) p.catch(() => { });
}
function rest(b) { for (const [k, v] of awake) if (!b || k === b) { awake.delete(k); v.classList.remove('on'); setTimeout(() => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }, 260); } }
function living() {
  rest(); middle?.disconnect(); const all = [...$('grid').children];
  if (touch) { middle = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? wake(e.target) : rest(e.target)), { rootMargin: '-46% 0px -46% 0px' }); all.forEach(b => middle.observe(b)); }
  else all.forEach(b => { b.onpointerenter = b.onfocus = () => wake(b); b.onpointerleave = b.onblur = () => rest(b); });
}
function strip() {
  const gid = u => (String(u).match(/gallery\/(\d+)/) || [])[1] || u, known = new Set(D.works.map(w => w.behance && gid(w.behance)).filter(Boolean)); const items = feed.filter(f => !f.hidden && !known.has(gid(f.url))).slice(0, 14); $('feed').hidden = !items.length;
  $('strip').replaceChildren(...items.map(f => { const a = el('a'); a.href = f.url; a.target = '_blank'; a.rel = 'noopener'; const im = el('img'); im.src = /^https?:/.test(f.cover) ? f.cover : base + f.cover; im.alt = ''; im.loading = 'lazy'; im.onerror = () => a.remove(); a.append(im, el('span', '', String(f.title).replace(/^\s*artex[^|–-]*[|–-]\s*/i, ''))); return a; }));
}
function services() {
  const X = T[lang], out = (href, cls, txt) => { const a = el('a', cls, txt); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
  { const [h, d, topic] = X.core, b = out(wa('svc', { title: topic }), 'btn', X.ask); b.setAttribute('aria-label', `${X.ask}: ${topic}`); const r = el('div'); r.append(el('p', '', d), b); $('core').replaceChildren(el('h3', '', h), r); }
  $('places').replaceChildren(...X.place.map(([n, h, l, topic]) => { const d = el('div', 'place'), u = el('ul'), b = out(wa('svc', { title: topic }), 'btn', X.ask); b.setAttribute('aria-label', `${X.ask}: ${topic}`); u.append(...l.map(i => el('li', '', i))); d.append(el('h3', '', n), el('p', '', h), u, b); return d; }));
  $('svc').replaceChildren(...X.svc.map(([n, d]) => { const li = el('li'), a = out(wa('svc', { title: n }), 'btn', X.ask); a.setAttribute('aria-label', `${X.ask}: ${n}`); li.append(el('h3', '', n), el('p', '', d), a); return li; }));
  $('spec').replaceChildren(...X.spec.map(([n, d]) => { const v = el('div'); v.append(el('dt', '', n), el('dd', '', d)); return v; }));
  const was = [...$('faq').children].map(d => d.open); $('faq').replaceChildren(...X.faq.map(([q, a], i) => { const d = el('details'); d.open = was.length ? was[i] : !i; d.append(el('summary', '', q), el('p', '', a)); return d; }));
  const w = D.whatsapp || ''; $('num').textContent = '+' + (/^213\d{9}$/.test(w) ? w.replace(/^(213)(\d{3})(\d\d)(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5') : w);
}
function roll() { $('roll').replaceChildren(...(D.credits || []).map(c => { const d = el('div'); d.append(el('dt', '', pickL(c.role)), el('dd', '', c.name)); return d; })); }
function links() { $('links').replaceChildren(...[['WhatsApp', wa('general')], ['Instagram', D.instagram], ['Behance', D.behance], [t('email'), D.email && 'mailto:' + D.email]].filter(x => x[1]).map(([n, h]) => { const a = el('a', '', n); a.href = h; if (!h.startsWith('mailto')) { a.target = '_blank'; a.rel = 'noopener'; } return a; })); }

/* ---------- player ---------- */
let nth = 0; const now = () => list[cur] && reel(list[cur])[nth];
function say() {
  const w = list[cur], f = now(); if (!f) return; $('pT').textContent = pickL(f.title); $('pC').textContent = who(w); $('pD').textContent = f.did ? pickL(f.did) : ''; const all = reel(w), box = $('pReel'); $('pMore').hidden = all.length < 2; $('pMoreT').textContent = t('moreOf');
  if (all.length > 1) { if (box.of !== w || box.lang !== lang) { box.of = w; box.lang = lang; box.replaceChildren(...all.map((x, k) => { const b = el('button'), im = el('img'); b.type = 'button'; b.setAttribute('aria-label', `${t('play')}: ${pickL(x.title)}`); im.src = at(x) + '-s.jpg'; im.alt = ''; im.loading = 'lazy'; b.append(im); b.onclick = () => open(cur, false, k); return b; })); } [...box.children].forEach((b, k) => b.setAttribute('aria-current', k === nth)); const b = box.children[nth]; box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, top: b.offsetTop - (box.clientHeight - b.offsetHeight) / 2, behavior: calm ? 'auto' : 'smooth' }); }
  const a = $('pLike'); a.href = wa('like', { title: pickL(f.title) }); a.target = '_blank'; a.rel = 'noopener'; }
/* full quality first; the lighter file only when the line cannot follow */
const net = navigator.connection || {}; let light = !!(net.saveData || /2g|3g/.test(net.effectiveType || '') || (net.downlink && net.downlink < 3)), stall = 0;
const film = f => `${at(f)}${(f.hd || f.at) && !light ? '-hd' : ''}.mp4`;
function lighter() { const f = now(); if (light || !P.open || !(f?.hd || f?.at)) return; light = true; const from = V.currentTime; V.src = film(f); V.addEventListener('loadedmetadata', () => { if (from > .3) V.currentTime = from; }, { once: true }); const p = V.play(); if (p) p.catch(() => { }); }
V.addEventListener('waiting', () => { clearTimeout(stall); stall = setTimeout(lighter, V.currentTime < .3 ? 6000 : 2500); });
for (const e of ['playing', 'pause', 'emptied', 'ended']) V.addEventListener(e, () => clearTimeout(stall));
function open(i, push = true, k = 0) {
  cur = (i + list.length) % list.length; nth = k < 0 ? reel(list[cur]).length - 1 : k; const w = now(); rest(); P.classList.toggle('is-wide', w.w > w.h); V.poster = at(w) + '.jpg'; V.src = film(w); V.width = w.w; V.height = w.h; V.setAttribute('aria-label', pickL(w.title));
  if (!P.open) { P.showModal(); if (push) history.pushState({ p: 1 }, ''); } say(); city && city.pause(); const p = V.play(); if (p) p.catch(() => { });
}
const step = d => { const k = nth + d; k < 0 ? open(cur - 1, false, -1) : k < reel(list[cur]).length ? open(cur, false, k) : open(cur + 1, false); };
let skipPop = false;
function shut(back = true) { if (!P.open) return; V.pause(); V.removeAttribute('src'); V.load(); P.close(); cur = -1; if (back && history.state?.p) { skipPop = true; history.back(); } if (city) city.play(); }
$('pClose').onclick = () => shut(); $('pNext').onclick = () => step(1); P.addEventListener('cancel', e => { e.preventDefault(); shut(); });
P.addEventListener('click', e => { if (e.target === P) shut(); });
P.addEventListener('keydown', e => { if (e.target === V) return; if (e.key === 'ArrowRight') step(lang === 'ar' ? -1 : 1); if (e.key === 'ArrowLeft') step(lang === 'ar' ? 1 : -1); });
addEventListener('popstate', () => { if (skipPop) { skipPop = false; return; } if (P.open) shut(false); else if (city && city.mode === 'drive') leaveCity(false); });
function openWork(w) { filter = 'all'; chips(); grid(); open(list.indexOf(w)); }

/* ---------- the city ---------- */
const stage = $('stage'), hud = $('hud'); let slotsData = [], seenN = 0, hintT = 0; const LOGO = [...document.querySelectorAll('#wava path')].map(p => ({ d: p.getAttribute('d') }));
function bill() { // the client's own screen
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 540, 960); x.fillStyle = '#000'; const rtl = lang === 'ar';
  x.save(); x.translate(rtl ? 540 - 46 - 230 : 46, 64); x.scale(.23, .23); LOGO.forEach(l => x.fill(new Path2D(l.d))); x.restore();
  const lines = (T[lang][me ? 'billMe' : 'bill']).map(s => s.replace('{name}', me ? me.name : '')); let fs = 96; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; const f = () => x.font = `700 ${fs}px Rubik, Arial, sans-serif`; f(); while (fs > 34 && Math.max(...lines.map(l => x.measureText(l).width)) > 452) { fs -= 2; f(); }
  lines.forEach((l, i) => x.fillText(l, rtl ? 494 : 46, 400 + i * fs * 1.14)); return c;
}
function gl() { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } }
async function startCity() {
  if (!gl()) { $('drive').hidden = true; return; }
  const { createCity } = await import('./city.js?v=1798511673057'); try { await document.fonts.load('700 40px Rubik'); if (lang === 'ar') await document.fonts.load('700 40px Rubik', 'ع'); } catch { }
  let pool = D.works; if (me && !['all', 'agency'].includes(me.sector)) pool = [...D.works.filter(w => inSector(w, me.sector)), ...D.works.filter(w => !inSector(w, me.sector))];
  const w = pool.slice(0, 11); slotsData = [{ w: 540, h: 960, draw: bill }, ...w.map(x => ({ work: x, w: x.w, h: x.h, poster: at(x) + '.jpg', loop: x.loop === false ? null : at(x) + '-loop.mp4' }))];
  while (slotsData.length < 6 && w.length) slotsData.push({ ...slotsData[1 + (slotsData.length - 1) % w.length], again: true });
  const small = Math.min(screen.width, screen.height) < 820;
  city = window.city = createCity({ host: stage, slots: slotsData, logo: { letters: LOGO }, lowPower: small, rtl: () => document.documentElement.dir === 'rtl', shift: () => stage.clientWidth / stage.clientHeight < .8 ? [0, .292] : [document.documentElement.dir === 'rtl' ? .06 : -.06, .13],
    onReady: () => stage.classList.add('live'), onArrive: (i, n) => { seenN = n; card(); }, onLeave: () => card() });
  if (calm) { city.still(.016, 2); stage.classList.add('live'); } else watchStage();
}
let onScreen = true; function watchStage() { new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { threshold: .02 }).observe($('open')); document.addEventListener('visibilitychange', sync); sync(); }
function sync() { if (!city) return; if (onScreen && !document.hidden && !P.open) city.play(); else city.pause(); }
const place = () => city && city.info.at;
function card() {
  if (!city) return; const i = place(), s = slotsData[i], c = $('card'); const here = i >= 0; c.classList.toggle('here', here); $('watch').hidden = !here;
  if (here) { if (s.work) { $('cardT').textContent = pickL(s.work.title); $('cardC').textContent = who(s.work); $('watch').textContent = t('watch'); } else { $('cardT').textContent = me ? t('yoursMe', { name: me.name }) : t('yours'); $('cardC').textContent = t('yoursC'); $('watch').textContent = t('start'); } }
  $('count').textContent = t('seen', { n: seenN, t: slotsData.length }); $('exit').setAttribute('aria-label', t('exit'));
}
function use() { const i = place(); if (i < 0) return; const s = slotsData[i]; if (s.work) openWork(s.work); else Object.assign(document.createElement('a'), { href: wa('general'), target: '_blank', rel: 'noopener' }).click(); }
function enterCity() {
  if (!city) return; document.documentElement.classList.add('driving'); hud.hidden = false; scrollTo(0, 0); history.pushState({ city: 1 }, ''); city.setMode('drive'); city.play(); card(); map(); city.canvas.focus?.();
  const h = $('hint'); h.textContent = matchMedia('(pointer:coarse)').matches ? t('touch') : t('keys'); h.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('on'), 7000); city.goTo(0); setTimeout(() => { city.resize(); $('next').focus({ preventScroll: true }); }, 60);
}
function leaveCity(back = true) { if (!city || city.mode !== 'drive') return; document.documentElement.classList.remove('driving'); hud.hidden = true; city.input(0, 0); city.setMode('cruise'); if (calm) city.pause(); if (back && history.state?.city) history.back(); setTimeout(() => { city.resize(); $('drive').focus({ preventScroll: true }); }, 60); }
$('drive').onclick = enterCity; $('exit').onclick = () => leaveCity(); $('watch').onclick = use; $('next').onclick = () => { $('hint').classList.remove('on'); city.next(1); card(); };

/* driving: hold the road, slide to steer */
let ptr = null; const keys = {};
stage.addEventListener('pointerdown', e => { if (!city || city.mode !== 'drive') return; ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), moved: 0 }; stage.setPointerCapture(e.pointerId); setTimeout(() => { if (ptr && performance.now() - ptr.at >= 150) city.input(ptr.s || 0, 1); }, 160); });
stage.addEventListener('pointermove', e => { if (!ptr || e.pointerId !== ptr.id) return; const dx = e.clientX - ptr.x; ptr.moved = Math.max(ptr.moved, Math.hypot(dx, e.clientY - ptr.y)); ptr.s = Math.max(-1, Math.min(1, dx / 80)); if (performance.now() - ptr.at > 150 || ptr.moved > 12) city.input(ptr.s, 1); });
const up = e => { if (!ptr || e.pointerId !== ptr.id) return; const tap = performance.now() - ptr.at < 260 && ptr.moved < 12; ptr = null; city.input(0, 0); if (tap && e.type === 'pointerup') { const i = city.pick(e.clientX, e.clientY); if (i >= 0) { const s = slotsData[i]; if (s.work) openWork(s.work); else if (i === place()) use(); else city.goTo(i); } } };
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
const K = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
function drive() { city.input((keys.r ? 1 : 0) - (keys.l ? 1 : 0), keys.u ? 1 : keys.d ? -1 : (keys.l || keys.r) ? .4 : 0); }
addEventListener('keydown', e => { if (!city || city.mode !== 'drive' || P.open) return; if (K[e.code]) { e.preventDefault(); keys[K[e.code]] = 1; drive(); $('hint').classList.remove('on'); } else if (e.key === 'Escape') leaveCity(); else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') use(); });
addEventListener('keyup', e => { if (K[e.code] && city) { keys[K[e.code]] = 0; if (city.mode === 'drive') drive(); } });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; if (city && city.mode === 'drive') city.input(0, 0); });

/* small map */
function map() {
  if (hud.hidden || !city) return; const c = $('map'), x = c.getContext('2d'), S = c.width, m = city.map; if (!m.b) { const xs = m.pts.map(p => p[0]), zs = m.pts.map(p => p[1]); const a = Math.min(...xs), b = Math.max(...xs), d = Math.min(...zs), e = Math.max(...zs); m.b = { cx: (a + b) / 2, cz: (d + e) / 2, k: (S - 52) / Math.max(b - a, e - d) }; }
  const f = (px, pz) => [S / 2 + (px - m.b.cx) * m.b.k, S / 2 + (pz - m.b.cz) * m.b.k]; x.clearRect(0, 0, S, S); x.beginPath(); m.pts.forEach((p, i) => { const q = f(...p); i ? x.lineTo(...q) : x.moveTo(...q); }); x.closePath(); x.fillStyle = 'rgba(255,255,255,.13)'; x.fill(); x.lineWidth = 9; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.stroke(); x.lineWidth = 3; x.strokeStyle = '#000'; x.stroke();
  m.slots.forEach((p, i) => { const q = f(...p); x.beginPath(); x.arc(q[0], q[1], 10, 0, 7); x.fillStyle = m.seen(i) ? '#fff' : '#000'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke(); });
  const I = city.info, q = f(I.pos.x, I.pos.z); x.save(); x.translate(...q); x.rotate(Math.PI - I.yaw); x.beginPath(); x.moveTo(0, -19); x.lineTo(13, 14); x.lineTo(0, 7); x.lineTo(-13, 14); x.closePath(); x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 5; x.stroke(); x.fill(); x.restore(); setTimeout(() => requestAnimationFrame(map), 60);
}

/* ---------- small things ---------- */
addEventListener('hashchange', () => { const f = DOORS[location.hash.slice(1)]; if (f) return choose(f, true); const n = readLink(location.hash); if (n && (n.name !== me?.name || n.sector !== me?.sector || n.lang !== me?.lang)) location.reload(); });
new IntersectionObserver(([e]) => $('bar').classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 }).observe($('lead'));
try { const s = localStorage.getItem('wava-lang'); if (s && !me?.lang && !new URLSearchParams(location.search).get('lang')) lang = s; } catch { }
if (me?.lang) lang = me.lang;
words();
try { [D, feed] = await Promise.all([get('data/works.json'), get('data/behance.json').catch(() => []), fresh()]); } catch (e) { console.error(e); }
words();
{ const f = DOORS[location.hash.slice(1)]; if (f && D.works.some(w => inSector(w, f))) choose(f, true); }
{ const j = el('script'); j.type = 'application/ld+json'; j.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'WAVA Production', url: base, image: base + 'assets/share.jpg', logo: base + 'assets/icon-512.png', telephone: '+' + D.whatsapp, address: { '@type': 'PostalAddress', addressLocality: 'Sidi Bel Abbès', addressCountry: 'DZ' }, areaServed: ['Sidi Bel Abbès', 'Oran', 'Algeria', 'Worldwide'], knowsLanguage: ['ar-DZ', 'ar', 'fr', 'en'], sameAs: [D.instagram, D.behance].filter(Boolean), makesOffer: T.en.svc.map(([n, d]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n, description: d } })) }); document.head.append(j); }
(window.requestIdleCallback || setTimeout)(() => startCity().catch(e => { console.warn('city off', e); $('drive').hidden = true; }), { timeout: 1200 });
