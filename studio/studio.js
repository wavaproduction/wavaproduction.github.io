// The client desk. Everything he writes here stays on this device.
import { makeLink, DOORS } from '../assets/link.js';
import { MSG, REPLIES, BLANKS, fill, textOf } from './messages.js';

const KEY = 'wava-clients', DAY = 864e5, GOAL = 3;
const SEC = { dental: 'أسنان وعيادات', training: 'مدارس ودورات', shops: 'متجر أو تجارة إلكترونية', build: 'بناء وعقار', travel: 'سفر', brands: 'شركة أو خدمات', agency: 'وكالة تسويق', all: 'مجال آخر' };
const ROOMS = { dental: 'أطباء الأسنان والعيادات', training: 'المدارس والدورات', shops: 'التجارة الإلكترونية والمتاجر', build: 'البناء والعقار', travel: 'السفر', brands: 'الشركات والخدمات', podcast: 'البودكاست', motion: 'موشن ديزاين' };
const LNG = { en: 'English', fr: 'Français', ar: 'العربية' };
const view = document.getElementById('view'), toastBox = document.getElementById('toast');
let db = load(), base = new URL('..', location.href).href.replace(/[?#].*$/, ''), draft = { name: '', sector: 'dental', lang: 'fr', contact: '' }, undo = null, tt = 0;

function load() { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { clients: d.clients || [], blanks: d.blanks || {} }; } catch { return { clients: [], blanks: {} }; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { say('هذا المتصفح لا يحفظ القائمة. افتح الصفحة خارج الوضع الخاص.'); } }
const h = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const k in a) { if (k === 'on') for (const ev in a.on) e.addEventListener(ev, a.on[ev]); else if (a[k] === true) e.setAttribute(k, ''); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]); } e.append(...kids.flat().filter(x => x != null && x !== false)); return e; };
const sod = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
const dayName = t => new Intl.DateTimeFormat('ar-DZ', { weekday: 'long', day: 'numeric', month: 'long', numberingSystem: 'latn' }).format(t);
const HOLD = { 'إنستغرام': Date.parse('2027-01-28T12:00:00+01:00') }; // Instagram stopped his messages until this day: nothing goes there before it
const due = () => db.clients.filter(c => c.due && c.due < sod() + DAY && !c.closed && !(Date.now() < (HOLD[c.via] || 0))).sort((a, b) => (b.top ? 1 : 0) - (a.top ? 1 : 0) || a.due - b.due);
const sentToday = () => db.clients.filter(c => c.log?.some(l => l[0] === 'first' && l[1] >= sod())).length;
const linkOf = c => c.link || makeLink(base, c);
const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const isMail = s => /@/.test(s || '');
function phone(s) { let d = (s || '').replace(/[^\d+]/g, ''); if (d.startsWith('+')) d = d.slice(1); else if (d.startsWith('00')) d = d.slice(2); else if (/^0[5-7]\d{8}$/.test(d)) d = '213' + d.slice(1); return d.length >= 9 ? d : ''; }
function sendUrl(c, text) { return isMail(c.contact) ? `mailto:${c.contact.trim()}?subject=${encodeURIComponent(c.subject || 'WAVA Production')}&body=${encodeURIComponent(text)}` : `https://wa.me/${phone(c.contact)}?text=${encodeURIComponent(text)}`; }
function say(msg, back) { undo = back || null; toastBox.replaceChildren(h('span', {}, msg), undo ? h('button', { type: 'button', on: { click: () => { undo(); undo = null; toastBox.classList.remove('on'); } } }, 'لم أرسلها') : ''); toastBox.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastBox.classList.remove('on'), undo ? 14000 : 4000); }
async function copy(t, done = 'نُسخت الرسالة.') { try { await navigator.clipboard.writeText(t); } catch { const a = h('textarea', { style: 'position:fixed;opacity:0' }); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } say(done); }

/* ---------- one message, ready to go ---------- */
function composer(c, key, onSent) {
  const m = MSG[key], ask = m.ask || [], vals = () => ({ name: c.name.trim(), link: linkOf(c), ...db.blanks }), ta = h('textarea', { dir: c.lang === 'ar' ? 'rtl' : 'ltr', lang: c.lang, 'aria-label': 'نص الرسالة' });
  const mail = isMail(c.contact), direct = mail || phone(c.contact) || !c.open; // otherwise: Instagram, LinkedIn or a website, where the text is pasted by hand
  const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
  const left = () => /\{\w+\}/.test(ta.value);
  const send = h('a', { class: 'btn', target: '_blank', rel: 'noopener' }, !direct ? `انسخ الرسالة وافتح ${c.via}` : mail ? 'أرسل بالإيميل' : 'أرسل على واتساب'), second = h('button', { type: 'button' }, direct ? 'انسخ الرسالة' : 'أرسلتها');
  const sync = () => { send.href = direct ? sendUrl(c, ta.value) : c.open; grow(); };
  const paint = () => { ta.value = fill(key === 'first' && c.first ? c.first : textOf(key, c), vals()); sync(); };
  const guard = () => { if (!c.name.trim()) { say('اكتب اسم الزبون أولاً.'); view.querySelector('input')?.focus(); return false; } if (left()) { say('املأ الخانات الناقصة في الرسالة.'); view.querySelector('.blanks input')?.focus(); return false; } return true; };
  ta.addEventListener('input', sync);
  send.addEventListener('click', e => { if (!guard()) return e.preventDefault(); if (direct) setTimeout(() => onSent('sent'), 60); else copy(ta.value, 'نُسخت. ألصقها في المحادثة، ثم ارجع واضغط «أرسلتها».'); });
  second.addEventListener('click', async () => { if (!guard()) return; if (!direct) return onSent('sent'); await copy(ta.value); onSent('copied'); });
  const box = h('div', {}, ask.length ? h('div', { class: 'blanks' }, ask.map(k => h('label', {}, BLANKS[k], h('input', { value: k === 'file' ? '' : db.blanks[k] || '', dir: 'auto', on: { input: e => { db.blanks[k] = e.target.value.trim(); save(); paint(); } } })))) : null, h('div', { class: 'sheet' }, ta), send, h('div', { class: 'row' }, second, h('button', { type: 'button', on: { click: () => guard() && copy(linkOf(c), 'نُسخ الرابط.') } }, 'انسخ الرابط')));
  if (ask.includes('file')) db.blanks.file = '';
  paint(); requestAnimationFrame(grow); box.paint = paint; return box;
}
function mark(c, key) { // remember what was sent and when to come back
  const before = JSON.stringify(c), n0 = MSG[key].next, next = n0 && key === 'first' && c.first ? [n0[0], 7] : n0; c.log = [...(c.log || []), [key, Date.now()]]; c.next = next ? next[0] : null; c.due = next ? sod() + next[1] * DAY : null; c.closed = false; if (key === 'start') c.client = true; save();
  return () => { Object.keys(c).forEach(k => delete c[k]); Object.assign(c, JSON.parse(before)); save(); };
}

/* ---------- today: one thing at a time ---------- */
function today() {
  const d = due(), n = sentToday(), goal = h('div', { class: 'goal' }, [0, 1, 2].map(i => h('i', { class: i < n ? 'on' : '' })), h('span', {}, n >= GOAL ? `أرسلت إلى ${count(n, 'زبون واحد', 'زبونين', 'زبائن', 'زبوناً')} اليوم. هذا يكفي.` : `زبائن جدد اليوم: ${n} من ${GOAL}`));
  if (d.length) {
    const c = d[0], last = c.log?.at(-1); const days = last ? Math.max(1, Math.round((sod() - sod(last[1])) / DAY)) : 0;
    if (!last && c.first) return [h('div', { class: 'goal' }, h('span', {}, `أرسلت ${n} اليوم. ${d.length > 1 ? `بقي ${count(d.length, 'رسالة واحدة', 'رسالتان', 'رسائل', 'رسالة')}` : 'هذه آخر رسالة اليوم'}.`)), h('h1', {}, h('bdi', {}, c.name)), h('p', { class: 'lead' }, [c.note, `أول رسالة، عبر ${c.via}.`].filter(Boolean).join('. ')), composer(c, 'first', () => { const b = mark(c, 'first'); say(`سُجّلت الرسالة إلى ${c.name}.`, () => { b(); go(); }); go(); }), h('div', { class: 'row' }, h('button', { type: 'button', on: { click: () => { c.due = sod() + DAY; save(); go(); } } }, 'أجّله إلى الغد'), h('button', { type: 'button', on: { click: () => { c.closed = true; c.due = null; save(); say(`لن نراسل ${c.name}.`); go(); } } }, 'لا أريده'))];
    return [goal, h('h1', {}, `حان وقت ${c.name}`), h('p', { class: 'lead' }, `${last ? `مرّ ${count(days, 'يوم واحد', 'يومان', 'أيام', 'يوماً')} على آخر رسالة. ` : ''}${d.length > 1 ? `بعده بقي ${count(d.length - 1, 'زبون واحد', 'زبونان', 'زبائن', 'زبوناً')}.` : ''}`),
      composer(c, c.next || 'follow1', () => { const b = mark(c, c.next || 'follow1'); say(`سُجّلت الرسالة إلى ${c.name}.`, () => { b(); go(); }); go(); }),
      h('div', { class: 'row' }, h('button', { type: 'button', on: { click: () => location.hash = '#client/' + c.id } }, 'لقد ردّ عليّ'), h('button', { type: 'button', on: { click: () => { c.due = sod() + DAY; save(); go(); } } }, 'أجّله إلى الغد'))];
  }
  return [goal, ...fresh()];
}
function fresh() {
  const c = draft; let msg; const re = () => msg.paint();
  const pick = (title, map, k) => h('fieldset', {}, h('legend', {}, title), h('div', { class: 'pick' }, Object.entries(map).map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(c[k] === v), on: { click: e => { c[k] = v; e.target.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); rebuild(); } } }, t))));
  const holder = h('div'); const rebuild = () => { msg = composer(c, 'first', () => { const nc = { ...c, name: c.name.trim(), id: Date.now().toString(36), at: Date.now() }; db.clients.unshift(nc); mark(nc, 'first'); draft = { name: '', sector: c.sector, lang: c.lang, contact: '' }; say(`${nc.name} في القائمة. أذكّرك به ${dayName(nc.due)}.`, () => { db.clients = db.clients.filter(x => x !== nc); draft = c; save(); go(); }); go(); }); holder.replaceChildren(msg); };
  rebuild();
  return [h('h1', {}, 'لمن نرسل الآن؟'), h('label', {}, 'اسمه كما يحب أن يراه', h('input', { value: c.name, placeholder: 'Dr Lina', dir: 'auto', autocomplete: 'off', enterkeyhint: 'next', on: { input: e => { c.name = e.target.value; re(); } } })),
    pick('مجاله', SEC, 'sector'), pick('لغته', LNG, 'lang'), h('label', {}, 'رقم واتساب أو إيميل، إن وُجد', h('input', { value: c.contact, dir: 'ltr', inputmode: 'text', autocomplete: 'off', placeholder: '0780 00 00 00', on: { change: e => { c.contact = e.target.value; rebuild(); }, input: e => { c.contact = e.target.value; } } })), holder];
}

/* ---------- clients ---------- */
function state(c) { if (c.closed) return 'متوقف'; if (c.first && !c.log?.length) return c.due && c.due <= sod() ? 'رسالته جاهزة اليوم' : `رسالته جاهزة ليوم ${dayName(c.due)}`; if (c.due) { const d = Math.round((c.due - sod()) / DAY); return d <= 0 ? 'حان وقته الآن' : d === 1 ? 'أعود إليه غداً' : `أعود إليه ${dayName(c.due)}`; } return c.client ? 'زبون' : 'انتهت المتابعة'; }
function clients() {
  const l = [...db.clients].sort((a, b) => (a.closed ? 1 : 0) - (b.closed ? 1 : 0) || (a.due || 9e15) - (b.due || 9e15));
  return [h('h1', {}, l.length ? 'الزبائن' : 'لا يوجد زبائن بعد'), l.length ? h('ul', { class: 'list' }, l.map(c => h('li', {}, h('a', { href: '#client/' + c.id }, h('b', {}, h('bdi', {}, c.name)), h('span', { class: c.due && c.due <= sod() && !c.closed ? 'due' : '' }, state(c)))))) : h('p', { class: 'lead' }, 'أول رسالة ترسلها من صفحة «اليوم» تضيف الزبون هنا وحدها.'),
    h('div', { class: 'small' }, l.length ? h('button', { type: 'button', on: { click: () => copy(JSON.stringify(db), 'نُسخت القائمة كلها. ألصقها في ملاحظاتك لتبقى عندك.') } }, 'انسخ القائمة احتياطاً') : null, h('button', { type: 'button', on: { click: restore } }, 'استرجع قائمة منسوخة'))];
}
function restore() {
  const ta = h('textarea', { 'aria-label': 'القائمة المنسوخة', placeholder: 'ألصق القائمة هنا', dir: 'ltr' });
  const ok = () => { try { const d = JSON.parse(ta.value); if (!Array.isArray(d.clients)) throw 0; const have = new Set(db.clients.map(c => c.id)); db.clients.push(...d.clients.filter(c => c && c.name && !have.has(c.id))); db.blanks = { ...d.blanks, ...db.blanks }; save(); go(); say('عادت القائمة.'); } catch { say('هذا النص ليس قائمة زبائن.'); } };
  view.replaceChildren(h('a', { class: 'back', href: '#clients', on: { click: () => setTimeout(go) } }, 'كل الزبائن'), h('h1', {}, 'استرجاع القائمة'), h('p', { class: 'lead' }, 'ألصق النص الذي نسخته من قبل. لا يُحذف أي زبون موجود.'), h('div', { class: 'sheet' }, ta), h('button', { class: 'btn', type: 'button', on: { click: ok } }, 'استرجعها')); ta.focus();
}
function client(id, key) {
  const c = db.clients.find(x => x.id === id); if (!c) return clients();
  const talk = c.log?.some(l => REPLIES.includes(l[0])), keys = [...REPLIES, 'offer', 'deliver', 'review', 'refer', 'back']; const on = key || '';
  return [h('a', { class: 'back', href: '#clients' }, 'كل الزبائن'), h('h1', {}, h('bdi', {}, c.name)), h('p', { class: 'lead' }, `${SEC[c.sector] || SEC.all}. ${state(c)}.`), h('p', { class: 'link' }, linkOf(c)),
    h('fieldset', {}, h('legend', {}, talk ? 'ماذا حدث الآن؟' : 'ماذا قال؟'), h('div', { class: 'pick' }, keys.map(k => h('button', { type: 'button', 'aria-pressed': String(k === on), on: { click: () => { location.hash = `#client/${id}/${k}`; } } }, MSG[k].label)))),
    on ? composer(c, on, () => { const b = mark(c, on); say('سُجّلت الرسالة.', () => { b(); go(); }); location.hash = '#client/' + id; }) : null,
    h('div', { class: 'small' }, h('button', { type: 'button', on: { click: () => { c.closed = !c.closed; if (c.closed) c.due = null; save(); go(); } } }, c.closed ? 'أعده إلى المتابعة' : 'أوقف متابعته'), h('button', { type: 'button', on: { click: () => { if (confirm(`هل تحذف ${c.name} من القائمة؟`)) { db.clients = db.clients.filter(x => x !== c); save(); location.hash = '#clients'; } } } }, 'احذفه'))];
}

/* ---------- the whole stock ---------- */
let mLang = 'fr';
function messages(key) {
  if (key && MSG[key]) { const c = { name: '', sector: 'dental', lang: mLang, contact: '' }; const sec = key === 'first' ? SEC : null; const ta = h('textarea', { readonly: true, dir: mLang === 'ar' ? 'rtl' : 'ltr', 'aria-label': 'نص الرسالة' }); const show = () => { ta.value = textOf(key, c); requestAnimationFrame(() => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }); }; show();
    return [h('a', { class: 'back', href: '#messages' }, 'كل الرسائل'), h('h1', {}, MSG[key].label), h('p', { class: 'lead' }, MSG[key].when), h('div', { class: 'pick', style: 'margin-top:18px' }, Object.entries(LNG).map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(mLang === v), on: { click: () => { mLang = v; go(false); } } }, t))), sec ? h('div', { class: 'pick' }, Object.entries(sec).map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(c.sector === v), on: { click: e => { c.sector = v; e.target.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); show(); } } }, t))) : null, h('div', { class: 'sheet' }, ta), h('button', { class: 'btn', type: 'button', on: { click: () => copy(ta.value) } }, 'انسخ الرسالة')]; }
  return [h('h1', {}, 'الرسائل'), h('p', { class: 'lead' }, 'لكل موقف رسالة جاهزة بثلاث لغات.'), h('ul', { class: 'list' }, Object.entries(MSG).map(([k, m]) => h('li', {}, h('a', { href: '#messages/' + k }, h('b', {}, m.label), h('span', {}, m.when)))))];
}

/* ---------- links ready to share ---------- */
let counts = null;
function links() {
  const row = (name, url, n) => h('li', { class: 'room' }, h('b', {}, name), h('span', {}, n ? count(n, 'فيديو واحد', 'فيديوهان', 'فيديوهات', 'فيديو') : ''), h('div', { class: 'row' }, h('button', { type: 'button', on: { click: () => copy(url, 'نُسخ الرابط.') } }, 'انسخ الرابط'), h('a', { class: 'send', href: 'https://wa.me/?text=' + encodeURIComponent(url), target: '_blank', rel: 'noopener' }, 'أرسله على واتساب')));
  const rooms = Object.entries(DOORS).filter(([, f]) => !counts || counts[f]);
  return [h('h1', {}, 'روابط جاهزة'), h('p', { class: 'lead' }, 'كل رابط يفتح الموقع على فيديوهات مجال واحد فقط.'), h('ul', { class: 'list' }, row('الموقع كله', base, counts?.all), ...rooms.map(([slug, f]) => row(ROOMS[f], base + '#' + slug, counts?.[f])))];
}

/* ---------- a list prepared for him: the file is sealed, and the key is only in his link ---------- */
async function openBox(code) {
  const [id, key] = code.split('.'), un = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
  try {
    const r = await fetch(`box/${id.replace(/[^\w-]/g, '')}.bin`, { cache: 'no-store' }); if (!r.ok) throw new Error('none'); const b = new Uint8Array(await r.arrayBuffer());
    const k = await crypto.subtle.importKey('raw', un(key), 'AES-GCM', false, ['decrypt']), list = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12))));
    const have = new Set(db.clients.map(c => c.lead).filter(Boolean)), fresh = list.clients.filter(c => !have.has(c.lead)); fresh.forEach((c, i) => db.clients.push({ contact: '', ...c, id: Date.now().toString(36) + i.toString(36), at: Date.now(), log: [], next: 'first', due: sod() + Math.floor(i / (list.perDay || 15)) * DAY })); save();
    say(fresh.length ? `أُضيف ${count(fresh.length, 'زبون واحد', 'زبونان', 'زبائن', 'زبوناً')} إلى قائمتك.` : 'هؤلاء الزبائن موجودون في قائمتك.');
  } catch { say('لم تُفتح القائمة. تأكد من الإنترنت ثم افتح الرابط مرة أخرى.'); }
  history.replaceState(null, '', location.pathname + '#today'); go();
}

/* ---------- moving around ---------- */
function go(top = true) {
  if (location.hash.startsWith('#box=')) { const code = location.hash.slice(5); history.replaceState(null, '', location.pathname + '#today'); openBox(code); return; }
  const [a, b, c] = location.hash.slice(1).split('/'); const page = a === 'clients' ? clients() : a === 'client' ? client(b, c) : a === 'messages' ? messages(b) : a === 'links' ? links() : today();
  view.replaceChildren(...page.filter(Boolean)); const tab = a === 'client' ? 'clients' : a || 'today'; document.querySelectorAll('#nav a').forEach(x => x.getAttribute('href') === '#' + tab ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); if (top) scrollTo(0, 0);
}
addEventListener('hashchange', () => go()); addEventListener('storage', () => { db = load(); go(false); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.activeElement?.matches('input,textarea')) { db = load(); go(false); } });
go();
fetch('../data/works.json').then(r => r.json()).then(d => { if (d.site && !/^https?:$/.test(location.protocol)) base = d.site; counts = { all: d.works.length }; d.works.forEach(w => (w.sectors || []).forEach(f => { counts[f] = (counts[f] || 0) + 1; })); if (!document.activeElement?.matches('input,textarea')) go(false); }).catch(() => { });
navigator.storage?.persist?.();
