// Hovereffekt på all text, efter React Bits "TechText" (https://reactbits.dev, MIT + Commons Clause).
// Originalet ritar ett enda ord på en canvas. Här ligger den riktiga texten kvar (sökbar, läsbar för
// skärmläsare, radbryts som vanligt) och effekten ritas ovanpå i ett genomskinligt lager:
//  - bokstaven under musen blir en streckad kontur,
//  - en markeringsram glider dit, med hörn, blinkande prickar och mått (på stor text),
//  - ett klick sparkar bokstaven uppåt på en fjäder och skickar en våg genom grannarna,
//    som lämnar sin kontur kvar medan de rör sig.
// Stora rubriker (40 px och uppåt) kör effekten av sig själva när ingen hovrar: ramen sveper
// fram och tillbaka över bokstäverna, och rubriken får en spark när den först syns.
// Bara på text från 24 px och uppåt. Inte på M-LUNA-partiklarna högst upp och inte i formulärfält. Hovring och klick bara med mus.

const EXCLUDE = '.brand, .pw-text, .btn, .pill, .fx-roll, button, [role="button"], script, style, textarea, input, select, option, canvas, svg, [data-notech], [contenteditable]';
const NO_KICK = 'a, button, label, summary, [role="button"], input, select, textarea';
const SPLIT_ROOT = 'h1, h2, h3, h4, .giant, [data-fx-chars], .hero-title';
const LABEL_FONT = '10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
/** Minsta textstorlek (px) där effekten körs: rubriker och underrubriker, inte brödtext. */
const MIN_SIZE = 24;
const SPRING = 320;
const BOUNCE = 0.4;
const DAMPING = 2 * Math.sqrt(SPRING) * (1 - BOUNCE * 0.96);
const KICK_DECAY = 0.62;

type Kick = { at: number; v: number };
type Glyph = { id: number; el: HTMLElement; wrapped: boolean; outline: number; y: number; v: number; kicks: Kick[] };
type Sprite = { image: HTMLCanvasElement; left: number; top: number };

const approach = (cur: number, target: number, dt: number, s: number) => cur + (target - cur) * (1 - Math.exp(-dt / s));
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const noise = (...values: number[]) => {
  let h = 2166136261;
  for (const value of values) {
    h = Math.imul(h ^ (value | 0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
};
const shown = (ch: string, tt: string) =>
  tt === 'uppercase' ? ch.toLocaleUpperCase('sv') : tt === 'lowercase' ? ch.toLocaleLowerCase('sv') : ch;

export function initTechText() {
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!mouse && reduce) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
  document.body.append(canvas);
  const ctx = canvas.getContext('2d')!;
  const measure = document.createElement('canvas').getContext('2d')!;

  let dpr = 1;
  let raf = 0;
  let last = 0;
  let pulse = 0;
  let nextId = 1;
  let hover: Glyph | null = null;
  let auto: Glyph | null = null;
  let autoRoot: HTMLElement | null = null;
  let sweep = 0;
  const kicked = new WeakSet<Element>();
  const glyphs = new Map<HTMLElement, Glyph>();
  const sprites = new Map<string, Sprite>();
  const pointer = { x: 0, y: 0, down: false, pressX: 0, pressY: 0, pressT: 0 };
  const frame = { x1: 0, y1: 0, x2: 0, y2: 0, alpha: 0, id: 0, size: 16 };

  const fit = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    sprites.clear();
  };
  fit();
  addEventListener('resize', () => (fit(), wake()), { passive: true });

  // --- Bokstäver i texten ---------------------------------------------------
  const wrapChar = (text: Text, offset: number): HTMLElement => {
    const parent = text.parentElement!;
    if (text.length === 1 && (parent.classList.contains('tt-ch') || parent.classList.contains('fx-c'))) return parent;
    const mid = offset > 0 ? text.splitText(offset) : text;
    if (mid.length > 1) mid.splitText(1);
    const span = document.createElement('span');
    span.className = 'tt-ch';
    mid.replaceWith(span);
    span.append(mid);
    return span;
  };

  const glyphOf = (el: HTMLElement): Glyph => {
    let g = glyphs.get(el);
    if (!g) {
      g = { id: nextId++, el, wrapped: el.classList.contains('tt-ch'), outline: 0, y: 0, v: 0, kicks: [] };
      glyphs.set(el, g);
      el.style.position = 'relative';
    }
    return g;
  };

  const release = (g: Glyph) => {
    glyphs.delete(g.el);
    if (!g.el.isConnected) return;
    g.el.style.removeProperty('position');
    g.el.style.removeProperty('top');
    g.el.style.removeProperty('opacity');
    if (g.wrapped) {
      const parent = g.el.parentNode;
      g.el.replaceWith(...g.el.childNodes);
      parent?.normalize();
    }
  };

  /** Nästa bokstav åt vänster (-1) eller höger (+1), inom samma textstycke. */
  const step = (el: HTMLElement, dir: number): HTMLElement | null => {
    if (el.classList.contains('fx-c')) {
      const root = el.closest(SPLIT_ROOT) ?? el.parentElement!;
      const list = [...root.querySelectorAll<HTMLElement>('.fx-c')];
      return list[list.indexOf(el) + dir] ?? null;
    }
    let n = dir < 0 ? el.previousSibling : el.nextSibling;
    while (n) {
      if (n.nodeType === 1) return (n as HTMLElement).classList.contains('tt-ch') ? (n as HTMLElement) : null;
      if (n.nodeType === 3) {
        const s = (n as Text).data;
        if (dir < 0) {
          for (let i = s.length - 1; i >= 0; i--) if (s[i].trim()) return wrapChar(n as Text, i);
        } else {
          for (let i = 0; i < s.length; i++) if (s[i].trim()) return wrapChar(n as Text, i);
        }
      }
      n = dir < 0 ? n.previousSibling : n.nextSibling;
    }
    return null;
  };

  // --- Var bokstaven ligger och hur den ser ut --------------------------------
  const info = (g: Glyph) => {
    const cs = getComputedStyle(g.el);
    const size = parseFloat(cs.fontSize) || 16;
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const ch = shown(g.el.textContent || '', cs.textTransform);
    measure.font = font;
    const m = measure.measureText(ch);
    const fa = m.fontBoundingBoxAscent || size * 0.8;
    const fd = m.fontBoundingBoxDescent || size * 0.2;
    const r = g.el.getBoundingClientRect();
    const baseline = r.top + (r.height - (fa + fd)) / 2 + fa;
    return {
      ch,
      font,
      size,
      color: cs.color,
      x: r.left,
      baseline,
      box: {
        x1: r.left - m.actualBoundingBoxLeft,
        x2: r.left + m.actualBoundingBoxRight,
        y1: baseline - m.actualBoundingBoxAscent,
        y2: baseline + m.actualBoundingBoxDescent,
      },
    };
  };

  const dashes = (ch: string, font: string, size: number, color: string): Sprite => {
    const key = `${font}|${ch}|${color}`;
    let s = sprites.get(key);
    if (s) return s;
    const sw = clamp((size / 40) * 1.5, 0.8, 1.5);
    const dash = clamp(size / 12, 1.5, 4);
    measure.font = font;
    const m = measure.measureText(ch);
    const pad = Math.ceil(sw * 2 + 4);
    const left = -m.actualBoundingBoxLeft - pad;
    const top = -m.actualBoundingBoxAscent - pad;
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + pad * 2;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + pad * 2;
    const image = document.createElement('canvas');
    image.width = Math.max(1, Math.ceil(w * dpr));
    image.height = Math.max(1, Math.ceil(h * dpr));
    const c = image.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
    c.font = font;
    c.textBaseline = 'alphabetic';
    c.lineJoin = 'round';
    c.lineWidth = sw * 2;
    c.strokeStyle = color;
    c.setLineDash([dash, dash / 2]);
    c.strokeText(ch, 0, 0);
    c.globalCompositeOperation = 'destination-out';
    c.fillText(ch, 0, 0);
    s = { image, left, top };
    sprites.set(key, s);
    return s;
  };

  const blit = (s: Sprite, x: number, y: number, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(s.image, Math.round((x + s.left) * dpr), Math.round((y + s.top) * dpr));
  };

  // --- Markeringsramen --------------------------------------------------------
  const perimeterPoint = (distance: number, w: number, h: number) => {
    let d = ((distance % (2 * (w + h))) + 2 * (w + h)) % (2 * (w + h));
    if (d < w) return [frame.x1 + d, frame.y1, 0, -1];
    d -= w;
    if (d < h) return [frame.x2, frame.y1 + d, 1, 0];
    d -= h;
    if (d < w) return [frame.x2 - d, frame.y2, 0, 1];
    d -= w;
    return [frame.x1, frame.y2 - d, -1, 0];
  };

  const drawFrame = (accent: string, label: string) => {
    if (frame.alpha < 0.01) return;
    const a = frame.alpha;
    const k = clamp(frame.size / 60, 0.35, 1);
    const crisp = (v: number) => Math.round(v) + 0.5;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = accent;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5 * a;
    ctx.strokeRect(crisp(frame.x1), crisp(frame.y1), frame.x2 - frame.x1, frame.y2 - frame.y1);
    ctx.globalAlpha = 0.95 * a;
    const c = frame.size < 20 ? 3 : 5;
    for (const [x, y] of [[frame.x1, frame.y1], [frame.x2, frame.y1], [frame.x2, frame.y2], [frame.x1, frame.y2]])
      ctx.fillRect(Math.round(x) - (c >> 1), Math.round(y) - (c >> 1), c, c);

    // Blinkande prickar runt ramen (färre och mindre på liten text)
    const w = frame.x2 - frame.x1;
    const h = frame.y2 - frame.y1;
    const perimeter = 2 * (w + h);
    const count = Math.round(15 * k);
    const time = reduce ? 0 : pulse;
    for (let i = 0; i < count; i++) {
      const period = 0.5 + noise(frame.id, i, 11) * 1.2;
      const t = time / period + noise(frame.id, i, 17);
      const cycle = Math.floor(t);
      const life = t - cycle;
      if (life > 0.7) continue;
      const [px, py, nx, ny] = perimeterPoint(noise(frame.id, i, cycle) * perimeter, w, h);
      const pick = noise(frame.id, i, cycle, 2);
      const size = Math.max(1, Math.round((pick < 0.46 ? 2 : pick < 0.7 ? 3 : pick < 0.84 ? 5 : pick < 0.94 ? 8 : 11) * k));
      const large = size >= 8 * k;
      const out = ((large ? 9 : 4) + Math.floor(noise(frame.id, i, cycle, 1) * 5) * 3) * k;
      const x = px + nx * out;
      const y = py + ny * out;
      const tone = noise(frame.id, i, cycle, 3);
      const blink = life < 0.06 || (life > 0.32 && life < 0.36) ? 0.35 : 1;
      ctx.globalAlpha = a * (large ? 0.3 + 0.4 * tone : 0.3 + 0.6 * tone) * blink;
      const l = Math.round(x - size / 2);
      const tp = Math.round(y - size / 2);
      if (tone < 0.26 || (large && tone < 0.78)) ctx.strokeRect(l + 0.5, tp + 0.5, size, size);
      else ctx.fillRect(l, tp, size, size);
    }
    // Två små prickar som jagar varandra runt ramen
    for (let j = 0; j < 2; j++) {
      const head = (time * 0.42 + j * 0.5) * perimeter;
      for (let i = 0; i < 4; i++) {
        const [x, y] = perimeterPoint(head - i * 6, w, h);
        const size = i === 0 ? 3 : 2;
        ctx.globalAlpha = a * [0.95, 0.55, 0.32, 0.16][i];
        ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
      }
    }
    // Mått ovanför ramen, bara på stor text
    if (label && frame.size >= 24) {
      ctx.font = LABEL_FONT;
      ctx.textBaseline = 'bottom';
      ctx.globalAlpha = 0.62 * a;
      ctx.fillText(label, Math.round(frame.x1), Math.round(frame.y1) - 7);
    }
    ctx.globalAlpha = 1;
  };

  // --- Loopen -----------------------------------------------------------------
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    pulse += dt;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#ff4b3a';
    let busy = false;
    let label = '';

    // Stor rubrik i bild och ingen som hovrar: låt ramen svepa över bokstäverna
    auto = null;
    if (!hover && autoRoot?.isConnected) {
      const chars = [...autoRoot.querySelectorAll<HTMLElement>('.fx-c')].filter((c) => c.textContent?.trim());
      if (chars.length) {
        sweep += dt;
        const idx = Math.round((0.5 - 0.5 * Math.cos(sweep * 0.75)) * (chars.length - 1));
        auto = glyphOf(chars[idx]);
      }
    }
    const focus = hover ?? auto;

    for (const g of [...glyphs.values()]) {
      if (!g.el.isConnected) {
        glyphs.delete(g.el);
        if (hover === g) hover = null;
        continue;
      }
      const target = g === focus ? 1 : 0;
      g.outline = reduce ? target : approach(g.outline, target, dt, 0.09);
      for (let i = g.kicks.length - 1; i >= 0; i--) {
        if (g.kicks[i].at > pulse) continue;
        g.v -= g.kicks[i].v;
        g.kicks.splice(i, 1);
      }
      if (Math.abs(g.y) > 0.05 || Math.abs(g.v) > 0.5) {
        g.v += (-SPRING * g.y - DAMPING * g.v) * dt;
        g.y += g.v * dt;
      } else {
        g.y = 0;
        g.v = 0;
      }
      g.el.style.top = g.y ? `${g.y.toFixed(2)}px` : '';
      g.el.style.opacity = g.outline > 0.001 ? String(1 - g.outline) : '';

      const settled = target === 0 && g.outline < 0.002 && g.y === 0 && g.kicks.length === 0;
      if (settled) {
        release(g);
        continue;
      }
      busy = true;

      const f = info(g);
      const art = dashes(f.ch, f.font, f.size, f.color);
      const moved = Math.abs(g.y);
      if (moved > 1) blit(art, f.x, f.baseline - g.y, Math.min(1, moved / 24) * 0.55); // konturen kvar hemma
      if (g.outline > 0.001) blit(art, f.x, f.baseline, g.outline);

      if (g === focus) {
        const pad = Math.max(3, f.size * 0.08);
        const box = { x1: f.box.x1 - pad, y1: f.box.y1 - pad, x2: f.box.x2 + pad, y2: f.box.y2 + pad };
        if (frame.alpha < 0.02 || frame.id === 0) Object.assign(frame, box);
        const glide = reduce ? 0.0001 : 0.08;
        frame.x1 = approach(frame.x1, box.x1, dt, glide);
        frame.y1 = approach(frame.y1, box.y1, dt, glide);
        frame.x2 = approach(frame.x2, box.x2, dt, glide);
        frame.y2 = approach(frame.y2, box.y2, dt, glide);
        frame.id = g.id;
        frame.size = f.size;
        label = `${f.ch}  ${Math.round(f.box.x2 - f.box.x1)} × ${Math.round(f.box.y2 - f.box.y1)}`;
      }
    }

    frame.alpha = approach(frame.alpha, focus ? 1 : 0, dt, 0.1);
    if (frame.alpha < 0.01 && !focus) frame.id = 0;
    drawFrame(accent, label);

    if (busy || frame.alpha > 0.01 || auto) raf = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  // --- Vilken bokstav pekar musen på? -----------------------------------------
  const caretAt = (x: number, y: number): [Text, number] | null => {
    const d = document as any;
    if (d.caretPositionFromPoint) {
      const p = d.caretPositionFromPoint(x, y);
      return p && p.offsetNode?.nodeType === 3 ? [p.offsetNode, p.offset] : null;
    }
    const r = d.caretRangeFromPoint?.(x, y);
    return r && r.startContainer.nodeType === 3 ? [r.startContainer, r.startOffset] : null;
  };

  const range = document.createRange();
  const pick = () => {
    if (pointer.down) return (hover = null);
    const hit = caretAt(pointer.x, pointer.y);
    if (!hit) return (hover = null);
    const [node, offset] = hit;
    const parent = node.parentElement;
    if (!parent || parent.closest(EXCLUDE)) return (hover = null);
    // Bara rubriker och underrubriker: ingen effekt på brödtext och små etiketter.
    if ((parseFloat(getComputedStyle(parent).fontSize) || 16) < MIN_SIZE) return (hover = null);
    for (const o of [offset, offset - 1]) {
      if (o < 0 || o >= node.length || !node.data[o].trim()) continue;
      range.setStart(node, o);
      range.setEnd(node, o + 1);
      const r = range.getBoundingClientRect();
      if (pointer.x >= r.left - 1 && pointer.x <= r.right + 1 && pointer.y >= r.top - 1 && pointer.y <= r.bottom + 1) {
        if (hover && hover.el.contains(node)) return hover;
        return (hover = glyphOf(wrapChar(node, o)));
      }
    }
    return (hover = null);
  };

  let pending = 0;
  const schedulePick = () => {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      pick();
      wake();
    });
  };

  // Sparken: bokstaven flyger upp, grannarna följer efter i en våg
  const kick = (g: Glyph) => {
    const strength = (parseFloat(getComputedStyle(g.el).fontSize) || 16) * 11;
    g.kicks.push({ at: pulse, v: strength });
    let left: HTMLElement | null = g.el;
    let right: HTMLElement | null = g.el;
    for (let d = 1; d < 40; d++) {
      const v = strength * Math.pow(KICK_DECAY, d);
      if (v < 30) break;
      left = left && step(left, -1);
      right = right && step(right, 1);
      if (left) glyphOf(left).kicks.push({ at: pulse + d * 0.055, v });
      if (right) glyphOf(right).kicks.push({ at: pulse + d * 0.055, v });
    }
    wake();
  };

  // Vilken stor rubrik ska svepas? Den som ligger närmast mitten av skärmen.
  const findAuto = () => {
    if (reduce || document.hidden || document.querySelector('[data-loader]:not(.gone)')) return;
    let best: HTMLElement | null = null;
    let bestD = Infinity;
    for (const el of document.querySelectorAll<HTMLElement>(SPLIT_ROOT)) {
      const chars = el.querySelectorAll<HTMLElement>('.fx-c');
      if (!chars.length || el.closest(EXCLUDE)) continue;
      if ((parseFloat(getComputedStyle(el).fontSize) || 0) < 40) continue;
      const r = el.getBoundingClientRect();
      if (r.top < 70 || r.bottom > innerHeight - 10 || r.width === 0) continue;
      // vänta tills rubrikens intåg är klart
      const lastCs = getComputedStyle(chars[chars.length - 1]);
      if (parseFloat(lastCs.opacity) < 0.99 || !/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(lastCs.transform)) continue;
      const d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
      if (d < bestD) (bestD = d), (best = el);
    }
    if (best !== autoRoot) {
      autoRoot = best;
      sweep = 0;
      if (best && !kicked.has(best)) {
        kicked.add(best);
        const first = [...best.querySelectorAll<HTMLElement>('.fx-c')].find((c) => c.textContent?.trim());
        if (first) kick(glyphOf(first));
      }
    }
    if (autoRoot) wake();
  };
  setInterval(findAuto, 500);
  addEventListener('scroll', findAuto, { passive: true });

  if (!mouse) return;

  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      schedulePick();
    },
    { passive: true },
  );
  addEventListener('scroll', schedulePick, { passive: true });
  (window as any).lenis?.on('scroll', schedulePick);
  document.documentElement.addEventListener('pointerleave', () => ((hover = null), wake()));

  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    Object.assign(pointer, { down: true, pressX: e.clientX, pressY: e.clientY, pressT: performance.now() });
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') return;
    const quick = performance.now() - pointer.pressT < 450 && Math.hypot(e.clientX - pointer.pressX, e.clientY - pointer.pressY) < 6;
    pointer.down = false;
    const g = hover ?? null;
    schedulePick();
    if (!quick || reduce || !g || g.el.closest(NO_KICK) || !getSelection()?.isCollapsed) return;
    kick(g);
  });
}
