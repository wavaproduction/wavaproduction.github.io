// Personal links: https://site/#dr-lina/dental/fr/<name>. Nothing about the client is stored on the site.
export const FIELDS = ['dental', 'training', 'shops', 'build', 'travel', 'brands', 'podcast', 'motion'];
export const SECTORS = [...FIELDS, 'agency', 'all'];
// Direct links to one field: https://site/#dentists
export const DOORS = { dentists: 'dental', schools: 'training', shops: 'shops', construction: 'build', travel: 'travel', companies: 'brands', podcasts: 'podcast', motion: 'motion' };
export const doorOf = f => Object.keys(DOORS).find(k => DOORS[k] === f) || '';
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); } catch { return ''; } };
const MAP = { 'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'dj', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'd', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ch', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'd', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'a', 'و': 'ou', 'ي': 'i', 'ى': 'a', 'ئ': 'i', 'ؤ': 'ou', 'ء': '' };
export function slug(n) { return n.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/^(د\.?|دكتور(ة)?|الدكتور(ة)?)\s+/, 'dr ').replace(/[\u0600-\u06ff]/g, c => MAP[c] ?? '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'client'; }
const title = s => s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
// the name is only written in the address when the short form cannot give it back exactly
export function makeLink(base, { name, sector = 'all', lang = 'en' }) { const n = name.trim().replace(/\s+/g, ' ').slice(0, 60), s = slug(n); return `${base.replace(/#.*$/, '').replace(/\/?$/, '/')}#${s}/${sector}/${lang}${title(s) === n.replace(/^(Dr|Pr)\./, '$1') ? '' : '/' + enc(n)}`; }
export function readLink(hash) { const p = decodeURIComponent((hash || '').replace(/^#/, '')).split('/'); if (p.length < 2 || !SECTORS.includes(p[1])) return null; const name = (p[3] && dec(p[3])) || title(p[0]); return { name: name.replace(/[<>]/g, '').slice(0, 60), sector: p[1], lang: /^(en|fr|ar)$/.test(p[2] || '') ? p[2] : null }; }
