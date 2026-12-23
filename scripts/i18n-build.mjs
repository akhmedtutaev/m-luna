// Makes the English site: after `astro build`, every Swedish page in dist/ gets an English copy
// under /en/... using the word list in src/i18n/en.json (Swedish text → English text).
// Text that has no English entry stays Swedish and is listed at the end of the build.
// Runs from the integration in astro.config.mjs; can also be run by hand: node scripts/i18n-build.mjs
import fs from 'fs';
import path from 'path';

export function buildEnglish(dist = 'dist', dictPath = 'src/i18n/en.json') {
  const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const missing = new Set();
  const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const encText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const encAttr = (s) => encText(s).replace(/"/g, '&quot;');
  const needs = (k) => /[A-Za-zÅÄÖåäö]/.test(k);
  const tr = (raw) => {
    const k = norm(decode(raw));
    if (!k || !needs(k)) return null;
    if (k in dict) return dict[k];
    missing.add(k);
    return null;
  };

  // Page links: /maskiner/x → /en/maskiner/x, / → /en. Files (images, scripts, fonts) stay as they are.
  const isPage = (h) => h.startsWith('/') && !h.startsWith('//') && !h.startsWith('/en/') && h !== '/en' && !/\.[a-z0-9]{2,5}($|[?#])/i.test(h) && !/^\/(_astro|images|bilder)/.test(h);
  const enHref = (h) => (h === '/' ? '/en' : h.startsWith('/#') ? '/en' + h.slice(1) : '/en' + h);

  const files = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!['_astro', 'images', 'en', 'bilder-butiker', 'bilder-nubway'].includes(e.name)) walk(p); }
    else if (p.endsWith('.html') && !/bilder-galleri|stilar/.test(p) && path.relative(dist, p) !== 'en.html') files.push(p);
  });
  walk(dist);

  const ATTR = /(\s)(alt|aria-label|placeholder|title|content|data-lb-cap|data-lb-alt|data-text|data-label)="([^"]*)"/g;
  for (const f of files) {
    const rel = path.relative(dist, f); // index.html, maskiner.html, maskiner/qdtm-32.html
    const html = fs.readFileSync(f, 'utf8');
    const svPath = '/' + rel.replace(/\.html$/, '').replace(/(^|\/)index$/, '');
    const parts = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>)/);
    const out = parts.map((p) => {
      if (!p) return p;
      if (p.startsWith('<script')) {
        // The search box keeps its list as JSON: translate its words and point it at English pages.
        if (!/application\/json/.test(p)) return p;
        const m = p.match(/^(<script[^>]*>)([\s\S]*)(<\/script>)$/);
        try {
          const data = JSON.parse(m[2]);
          const walkJson = (v) => Array.isArray(v) ? v.map(walkJson) : v && typeof v === 'object'
            ? Object.fromEntries(Object.entries(v).map(([key, val]) => [key, key === 'h' && typeof val === 'string' && isPage(val) ? enHref(val) : key === 'k' ? val : walkJson(val)]))
            : typeof v === 'string' ? (tr(v) ?? v) : v;
          return m[1] + JSON.stringify(walkJson(data)).replace(/</g, '\\u003c') + m[3];
        } catch { return p; }
      }
      if (p.startsWith('<style') || p.startsWith('<!--')) return p;
      if (p.startsWith('<')) {
        let t = p;
        if (/^<html\b/.test(t)) t = t.replace(/lang="sv"/, 'lang="en"');
        // Language switch: on English pages it points back to the Swedish page
        if (/data-lang-switch/.test(t)) return t.replace(/href="[^"]*"/, `href="${svPath}"`).replace(/hreflang="en"/, 'hreflang="sv"').replace(/lang="en"/, 'lang="sv"').replace(/aria-label="English"/, 'aria-label="Svenska"');
        if (/^<link[^>]*rel="canonical"/.test(t) || /property="og:url"/.test(t)) t = t.replace(/(href|content)="https?:\/\/[^/"]+(\/[^"]*)"/, (a, k, pth) => a.replace(pth, enHref(pth)));
        if (/property="og:locale"/.test(t)) t = t.replace(/sv_SE/, 'en_GB');
        t = t.replace(/(\s(?:href|action))="([^"]*)"/g, (a, k, h) => (!/hreflang/.test(t) && !/data-lang-switch/.test(t) && isPage(h) ? `${k}="${enHref(h)}"` : a));
        t = t.replace(ATTR, (a, sp, name, val) => {
          if (name === 'content' && !/name="(description|twitter:[a-z]+)"|property="og:(title|description)"/.test(t)) return a;
          const e = tr(val);
          return e == null ? a : `${sp}${name}="${encAttr(e)}"`;
        });
        return t;
      }
      const e = tr(p);
      if (e == null) return p;
      const lead = p.match(/^\s*/)[0], trail = p.match(/\s*$/)[0];
      return lead + encText(e) + trail;
    });
    const dest = path.join(dist, 'en', rel === 'index.html' ? '../en.html' : rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, out.join(''));
  }
  // The English pages go into the sitemap too, so Google finds them (404 and test pages are left out).
  const sm = path.join(dist, 'sitemap-0.xml');
  if (fs.existsSync(sm)) {
    const xml = fs.readFileSync(sm, 'utf8');
    if (!xml.includes('/en</loc>')) {
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      const add = locs.map((u) => { const x = new URL(u); return `<url><loc>${x.origin}${enHref(x.pathname)}</loc></url>`; }).join('');
      fs.writeFileSync(sm, xml.replace('</urlset>', add + '</urlset>'));
    }
  }
  const miss = [...missing];
  fs.writeFileSync(path.join('scripts', 'i18n-missing.json'), JSON.stringify(miss, null, 1));
  console.log(`[i18n] ${files.length} English pages written; ${miss.length} text pieces without English (scripts/i18n-missing.json)`);
}

if (process.argv[1] && process.argv[1].endsWith('i18n-build.mjs')) buildEnglish();
