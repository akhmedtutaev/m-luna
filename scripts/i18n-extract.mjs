// Lists every Swedish text piece in the built site (dist) that the English version needs.
import fs from 'fs';
import path from 'path';
const dist = 'dist';
const files = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) { if (!['_astro', 'images', 'en', 'bilder-butiker', 'bilder-nubway'].includes(e.name)) walk(p); }
  else if (p.endsWith('.html') && !/bilder-galleri|stilar/.test(p)) files.push(p);
});
walk(dist);
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const seen = new Map();
const add = (s, f) => { const k = norm(s); if (!k || !/[A-Za-zÅÄÖåäö]/.test(k)) return; if (/^[\w.-]+$/.test(k) && !/[åäö]/i.test(k) && k.length < 3) return; seen.set(k, (seen.get(k) || 0) + 1); };
const ATTR = /\s(alt|aria-label|placeholder|title|content|data-lb-cap|data-lb-alt|data-text|data-label)="([^"]*)"/g;
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const parts = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>)/);
  for (const p of parts) {
    if (!p) continue;
    if (p.startsWith('<script') || p.startsWith('<style') || p.startsWith('<!--')) continue;
    if (p.startsWith('<')) { for (const m of p.matchAll(ATTR)) { if (m[1] === 'content' && !/name="(description|og:|twitter)|property="og:(title|description)"/.test(p)) continue; add(m[2].replace(/&amp;/g,'&').replace(/&quot;/g,'"'), f); } }
    else add(p.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' '), f);
  }
}
const out = [...seen.keys()].sort();
fs.writeFileSync(process.argv[2] || '/dev/stdout', JSON.stringify(out, null, 1));
console.error(out.length, 'unique strings from', files.length, 'pages');
