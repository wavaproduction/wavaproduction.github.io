// Reads the public Behance feed and adds what is new to the site: cover, title, date and link. Runs on GitHub, on a timer.
const { TOKEN, REPO, BEHANCE = 'productionwava', API = 'https://api.github.com', FEED = 'https://www.behance.net/feeds/user' } = process.env, R = `${API}/repos/${REPO}`;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function call(method, path, body, raw) {
  for (let n = 1; ; n++) {
    const r = await fetch(R + path, { method, body: body && JSON.stringify(body), headers: { Authorization: `Bearer ${TOKEN}`, Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json', 'User-Agent': 'WAVA-Studio', 'Content-Type': 'application/json' } }).catch(e => ({ ok: false, status: 0, text: async () => String(e) }));
    if (r.ok) return raw ? r.text() : r.status === 204 ? null : r.json(); if (n > 4 || (r.status && r.status < 500 && r.status !== 429)) throw Object.assign(new Error(`${method} ${path}: ${r.status} ${(await r.text()).slice(0, 200)}`), { status: r.status }); await wait(n * 3000);
  }
}
const un = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").trim();
const parse = xml => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, x]) => { const g = t => un((x.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)) || [, ''])[1]), url = g('link').split('?')[0], d = new Date(g('pubDate')); return { title: g('title'), url, id: (url.match(/gallery\/(\d+)/) || [])[1], image: (x.match(/<img[^>]+src=['"]([^'"]+)/) || [])[1] || '', date: isNaN(d) ? '' : d.toISOString().slice(0, 10) }; }).filter(i => i.id && i.title && i.image);
const gid = u => (String(u).match(/gallery\/(\d+)/) || [])[1] || u;
const get = async u => { const r = await fetch(u, { headers: { 'User-Agent': 'WAVA Studio/1.0 (portfolio sync)' } }); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r; };

async function run() {
  const res = await get(`${FEED}?username=${BEHANCE}`), xml = await res.text(), items = parse(xml); console.log(items.length, 'projects in the feed'); if (!items.length) console.log('Behance answered', res.status, res.headers.get('content-type'), xml.length, 'bytes:', xml.replace(/\s+/g, ' ').slice(0, 300));
  const branch = (await call('GET', '')).default_branch, head = (await call('GET', `/git/ref/heads/${branch}`)).object.sha, commit = await call('GET', `/git/commits/${head}`), read = p => call('GET', `/contents/${p}?ref=${head}`, null, true);
  const feed = JSON.parse(await read('data/behance.json')), works = JSON.parse(await read('data/works.json')).works, known = new Set([...feed.map(f => gid(f.url)), ...works.map(w => gid(w.behance))]), fresh = items.filter(i => !known.has(i.id)), tree = []; let renamed = 0;
  for (const i of items) { const f = feed.find(x => gid(x.url) === i.id); if (f && (f.title !== i.title || f.url !== i.url)) { f.title = i.title; f.url = i.url; renamed++; } } // he renamed a project on Behance
  for (const i of fresh.reverse()) {
    const r = await get(i.image), png = /png/.test(r.headers.get('content-type') || ''), cover = `media/behance/${i.id}.${png ? 'png' : 'jpg'}`, blob = await call('POST', '/git/blobs', { content: Buffer.from(await r.arrayBuffer()).toString('base64'), encoding: 'base64' });
    tree.push({ path: cover, mode: '100644', type: 'blob', sha: blob.sha }); feed.unshift({ title: i.title, url: i.url, cover, date: i.date }); console.log('new:', i.title);
  }
  const idle = (Date.now() - new Date(commit.committer?.date || Date.now())) / 864e5; if (!fresh.length && !renamed && idle < 45) return console.log('nothing new'); // a small sign of life keeps GitHub's timer on
  const v = String(Date.now()), html = (await read('index.html')).replace(/<meta name="version" content="[^"]*">/, `<meta name="version" content="${v}">`); if (fresh.length || renamed) tree.push({ path: 'data/behance.json', mode: '100644', type: 'blob', content: JSON.stringify(feed, null, 1) });
  tree.push({ path: 'index.html', mode: '100644', type: 'blob', content: html }, { path: 'data/version.json', mode: '100644', type: 'blob', content: JSON.stringify({ v, works: works.length }) });
  const t = await call('POST', '/git/trees', { base_tree: commit.tree.sha, tree }), c = await call('POST', '/git/commits', { message: fresh.length ? `Behance: ${fresh.map(f => f.title).join(', ')}` : 'Still here', tree: t.sha, parents: [head] }); await call('PATCH', `/git/refs/heads/${branch}`, { sha: c.sha }); await call('POST', '/pages/builds').catch(e => console.log(e.message)); console.log('site updated');
}
for (let n = 1; ; n++) { try { await run(); break; } catch (e) { console.log(e.message); if (n > 2) process.exit(1); await wait(n * 5000); } }
