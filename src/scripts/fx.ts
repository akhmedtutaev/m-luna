// Texteffekter för hela webbplatsen. Allt startar när texten kommer in i bild.
//  1. Rubriker: bokstav för bokstav reser sig ur oskärpa, glöder rött och svalnar till sin färg.
//  2. Små etiketter som "(OM OSS)": tecknen "avkodas" från slumptecken, som en skärm.
//  3. Brödtext: glider upp ur oskärpa, en rad i taget.
//  4. Knappar: texten rullar upp och en ny kopia rullar in underifrån vid hovring.
// Den som valt "minska rörelse" i sin dator får vanlig text utan effekter.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const HEADINGS = 'main h1, main h2, main h3, .giant, [data-fx-chars]';
const SKIP_HEAD = '[data-words], [data-nofx], .hero-title *, .acc-t';
const TAGS = '.tag, .cat, .t-tag, .breadcrumb, .stat-l, .tech-label';
const LINES = 'main p, main dd, main dt, main li > a, .footer p';
const ROLL = '.btn, .pill, .mail button';

function splitChars(el: HTMLElement) {
  if (el.dataset.fxDone) return;
  el.dataset.fxDone = '1';
  el.setAttribute('aria-label', el.textContent!.replace(/\s+/g, ' ').trim());
  let i = 0;
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) {
        const text = child.textContent || '';
        if (!text.trim()) continue;
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(' ');
          const w = document.createElement('span');
          w.className = part.length > 11 ? 'fx-w fx-long' : 'fx-w';
          w.setAttribute('aria-hidden', 'true');
          for (const ch of part) {
            const c = document.createElement('span');
            c.className = 'fx-c';
            c.style.setProperty('--ci', String(i++));
            c.textContent = ch;
            w.append(c);
          }
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !(child as HTMLElement).matches('sup, svg, img, br')) {
        walk(child);
      }
    }
  };
  walk(el);
  el.classList.add('fx-head');
}

const GLYPHS = 'M-LUNA0123456789<>/#%&*+=';
function scramble(el: HTMLElement) {
  const final = el.dataset.fxText ?? el.textContent ?? '';
  el.dataset.fxText = final;
  // Bara element med enbart text, så länkar och barn inte tappas
  if (el.children.length) return;
  const start = performance.now();
  const dur = 700;
  const step = (t: number) => {
    const p = Math.min(1, (t - start) / dur);
    const show = Math.floor(p * final.length);
    el.textContent = [...final]
      .map((ch, k) => (k < show || /[\s()/·.,]/.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
      .join('');
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = final;
  };
  requestAnimationFrame(step);
}

function rollText(el: HTMLElement) {
  if (el.dataset.fxDone || el.children.length || !el.textContent?.trim()) return;
  el.dataset.fxDone = '1';
  const text = el.textContent.trim();
  el.textContent = '';
  const box = document.createElement('span');
  box.className = 'fx-roll';
  box.setAttribute('data-text', text);
  const inner = document.createElement('span');
  inner.textContent = text;
  box.append(inner);
  el.append(box);
}

export function initFx(root: ParentNode = document) {
  if (reduce) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.classList.add('fx-in');
        if (el.classList.contains('fx-tag')) scramble(el);
        io.unobserve(el);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );

  root.querySelectorAll<HTMLElement>(HEADINGS).forEach((el) => {
    if (el.matches(SKIP_HEAD) || el.closest('[data-words]')) return;
    splitChars(el);
    if (!el.hasAttribute('data-fx-manual')) io.observe(el);
  });
  // Startsidans stora rubrik delas också, men tänds direkt
  root.querySelectorAll<HTMLElement>('.hero-title').forEach((el) => {
    splitChars(el);
    requestAnimationFrame(() => el.classList.add('fx-in'));
  });

  root.querySelectorAll<HTMLElement>(TAGS).forEach((el) => {
    if (el.closest('.txt')) return; // visningsytan har egen animation
    el.classList.add('fx-tag');
    io.observe(el);
  });

  root.querySelectorAll<HTMLElement>(LINES).forEach((el) => {
    if (
      el.matches('[data-words], .fx-tag, .fx-head') ||
      el.closest('[data-words], [data-reveal], .txt, .hero, .step, .menu, .edu, [data-acc] + div') ||
      el.closest('.fx-head')
    )
      return;
    el.classList.add('fx-up');
    io.observe(el);
  });

  root.querySelectorAll<HTMLElement>(ROLL).forEach(rollText);
}
