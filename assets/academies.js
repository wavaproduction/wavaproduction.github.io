// The section for academies on the home page. It stands alone: one script line in index.html; its words, its style and its links live here.
import { readLink, slug } from './link.js';
const T = {
  en: { nav: 'Academies', h: 'For academies and training centres', p: 'Three trainers announce their own course. See what a dentist learns in 30 seconds.', b: 'See the course videos', v: ['Sinus lift', 'Immediate implant placement', 'Clear aligners'] },
  fr: { nav: 'Académies', h: 'Pour les académies et les centres de formation', p: 'Trois formateurs annoncent eux-mêmes leur formation. Voyez ce qu’un dentiste apprend en 30 secondes.', b: 'Voir les vidéos de formation', v: ['Sinus lift', 'Implantation immédiate', 'Aligneurs transparents'] },
  ar: { nav: 'الأكاديميات', h: 'للأكاديميات ومراكز التكوين', p: 'ثلاثة أساتذة يعلنون عن دوراتهم بأنفسهم. شاهدوا ما يعرفه طبيب الأسنان في 30 ثانية.', b: 'شاهدوا فيديوهات الدورات', v: ['Sinus lift', 'الزرع الفوري', 'التقويم الشفاف'] }
};
const IDS = ['sinus-lift', 'implantology', 'orthodontics'], base = new URL('..', import.meta.url).href, root = document.documentElement, work = document.getElementById('work');
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const link = (lang, first) => { const me = readLink(location.hash); return `${base}formations/?lang=${lang}` + (me ? `#${slug(me.name)}/${first}/${b64(me.name)}` : `#/${first}`); };

const css = el('style'); css.textContent = `
.aca{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:28px clamp(36px,5vw,96px);align-items:center;padding-bottom:clamp(72px,9vw,150px)}
.aca p{margin-top:18px;color:#d2d2d2;font-size:clamp(17px,1.4vw,21px);max-width:28em;text-wrap:pretty}
.aca .btn{margin-top:28px}
.aca ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(8px,1.3vw,18px);list-style:none;margin:0;padding:0}
.aca li a{display:block;font-weight:600;line-height:1.3;text-decoration:none}
.aca li a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.aca li span{position:relative;display:block;aspect-ratio:9/16;border-radius:var(--round);overflow:hidden;background:#222;margin-bottom:12px}
.aca li img,.aca li video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
@media (max-width:820px){.aca{grid-template-columns:minmax(0,1fr)}.aca ul{order:1}.aca .act{order:2}.aca .btn{margin-top:4px}.aca li a{font-size:15px}}`;
document.head.append(css);

const box = el('section', 'aca wrap'); box.id = 'academies'; const txt = el('div'), h = el('h2', 'sec-h'), p = el('p'), list = el('ul'), act = el('a', 'btn'); txt.append(h, p);
const rows = IDS.map(id => { const li = el('li'), a = el('a'), s = el('span'), im = el('img'), n = el('b'); im.src = `${base}media/${id}.jpg`; im.alt = ''; im.loading = 'lazy'; n.style.fontWeight = 600; s.append(im); a.append(s, n); li.append(a); list.append(li);
  a.onpointerenter = e => { if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const v = el('video'); v.muted = v.loop = v.playsInline = true; v.src = `${base}media/${id}-loop.mp4`; s.append(v); v.play().catch(() => { }); };
  a.onpointerleave = () => s.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }); return { id, a, n }; });
const wide = matchMedia('(min-width:821px)'), place = () => { if (wide.matches) { txt.append(act); box.replaceChildren(txt, list); } else { const d = el('div', 'act'); d.append(act); box.replaceChildren(txt, list, d); } }; wide.addEventListener('change', place); place();
const navs = [...document.querySelectorAll('.nav')].map(n => { const a = el('a'); a.href = '#academies'; n.firstElementChild.after(a); return a; });
function say() { const lang = root.lang in T ? root.lang : 'en', t = T[lang]; h.textContent = t.h; p.textContent = t.p; act.textContent = t.b; act.href = link(lang, IDS[0]); navs.forEach(a => a.textContent = t.nav); rows.forEach((r, i) => { r.n.textContent = t.v[i]; r.a.href = link(lang, r.id); }); }
say(); new MutationObserver(say).observe(root, { attributes: true, attributeFilter: ['lang'] }); addEventListener('hashchange', say); work.after(box);
