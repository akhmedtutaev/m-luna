// Maskinen i startbilden byggs av partiklar i luften när man scrollar.
// 1. När sidan öppnas svävar tusentals små kuber (samma uttryck som M-LUNA-ordet) i luften.
// 2. När man scrollar dras de mjukt på plats, nerifrån och upp, och bildar maskinen (QDTM-36)
//    med fotots egna färger. När de har landat tonar det riktiga fotot fram och pilarna till delarna ritas.
// 3. När maskinen är klar släpper startbilden och sidan scrollar vidare.

export function initMachineBuild() {
  const pin = document.querySelector<HTMLElement>('[data-build-pin]');
  const build = pin?.querySelector<HTMLElement>('[data-build]');
  const cv = pin?.querySelector<HTMLCanvasElement>('[data-dust]');
  if (!pin || !build || !cv) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const hero = cv.parentElement!;
  const final = build.querySelector<HTMLImageElement>('.final')!;
  const scan = build.querySelector<HTMLElement>('.scan')!;
  const callouts = build.querySelector<SVGElement>('.callouts')!;
  const labels = build.querySelector<HTMLElement>('.labels')!;
  const hint = pin.querySelector<HTMLElement>('.build-hint');
  // Efter bygget: stora M-LUNA växer, sjunker bakom maskinen och följer med ner; maskinen och texterna tonar bort
  const brand = hero.querySelector<HTMLElement>('.brand');
  const heroText = [...hero.querySelectorAll<HTMLElement>('.hero-title, .hero-sub, .tech-row')];
  const ctx = cv.getContext('2d')!;

  // Partiklar: mål (tx, ty) i maskinens ruta, start (sx, sy) i luften, färg, fördröjning
  type P = { tx: number; ty: number; sx: number; sy: number; c: string; d: number; ph: number; sp: number };
  let parts: P[] = [];
  let W = 0,
    H = 0,
    dpr = 1,
    cell = 4;

  // fast slump så att det ser likadant ut varje gång
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const img = new Image();
  img.src = final.currentSrc || final.src;

  const layout = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth;
    H = hero.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    const hr = hero.getBoundingClientRect();
    const br = build.getBoundingClientRect();
    const box = { x: br.left - hr.left, y: br.top - hr.top, w: br.width, h: br.height };
    cell = W < 700 ? 4 : 5;
    if (!img.complete || !img.naturalWidth) return;
    // läs av fotot i maskinens storlek och gör en partikel per ruta som inte är genomskinlig
    const cols = Math.floor(box.w / cell),
      rows = Math.floor(box.h / cell);
    const off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    const o = off.getContext('2d', { willReadFrequently: true })!;
    o.drawImage(img, 0, 0, cols, rows);
    const px = o.getImageData(0, 0, cols, rows).data;
    seed = 11;
    parts = [];
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        if (px[i + 3] < 140) continue;
        const ang = rnd() * Math.PI * 2;
        const rad = 0.25 + rnd() * 0.75;
        parts.push({
          tx: box.x + x * cell,
          ty: box.y + y * cell,
          sx: W / 2 + Math.cos(ang) * rad * W * 0.62,
          sy: H * 0.45 + Math.sin(ang) * rad * H * 0.55,
          c: `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`,
          // nerifrån och upp, med lite slump
          d: (1 - y / rows) * 0.55 + rnd() * 0.15,
          ph: rnd() * Math.PI * 2,
          sp: 0.4 + rnd() * 0.8,
        });
      }
  };

  const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
  let target = 0,
    prog = 0,
    afterTarget = 0,
    after = 0,
    intro = 0,
    raf = 0,
    ready = false;
  const t0 = performance.now();
  let lastDone = -1;

  const progress = () => {
    const r = pin.getBoundingClientRect();
    const total = pin.offsetHeight - innerHeight;
    // första delen (ca en skärmhöjd) bygger maskinen, resten är efterspelet med loggan
    const span = Math.min(total * 0.8, innerHeight * 1.04);
    target = Math.max(0, Math.min(1, -r.top / span));
    afterTarget = Math.max(0, Math.min(1, (-r.top - span) / Math.max(1, total - span)));
  };

  const frame = (now: number) => {
    const t = (now - t0) / 1000;
    prog += (target - prog) * 0.09;
    after += (afterTarget - after) * 0.09;
    // Efterspel: loggan växer, kliver fram FRAMFÖR maskinen och sjunker, samtidigt som maskinen tonar bort.
    // Sedan släpper startbilden och loggan följer med sidan när den scrollar vidare.
    const settle = ease(after);
    const away = ease(after / 0.8);
    if (brand) {
      const ty = settle * H * 0.3;
      // lite större, men hela ordet ska alltid synas
      const grow = Math.min(0.12, (innerWidth * 0.985) / (brand.offsetWidth || innerWidth) - 1);
      brand.style.transform = `translateY(${ty.toFixed(1)}px) scale(${(1 + settle * Math.max(0, grow)).toFixed(4)})`;
      brand.style.zIndex = after > 0.01 ? '3' : '';
    }
    build.style.opacity = String(1 - away);
    build.style.transform = `translateY(${(-away * 60).toFixed(1)}px) scale(${(1 - away * 0.06).toFixed(4)})`;
    const textOut = String(1 - ease(after / 0.25));
    for (const el of heroText) el.style.opacity = textOut;
    intro = Math.min(1, intro + 0.012);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const done = ease((prog - 0.78) / 0.18); // fotot tar över
    const pa = (1 - done) * intro;
    if (pa > 0.01) {
      for (const p of parts) {
        const k = ease((prog - p.d * 0.6) / 0.42);
        // svävar i luften, lugnar sig när den närmar sig sin plats
        const drift = (1 - k) * 14;
        const fx = p.sx + Math.sin(t * p.sp + p.ph) * drift;
        const fy = p.sy + Math.cos(t * p.sp * 0.8 + p.ph) * drift;
        const x = fx + (p.tx - fx) * k;
        const y = fy + (p.ty - fy) * k;
        const s = cell * (0.35 + 0.6 * k);
        ctx.globalAlpha = pa * (0.25 + 0.75 * k);
        ctx.fillStyle = p.c;
        ctx.fillRect(x, y, s, s);
      }
      ctx.globalAlpha = 1;
    }
    final.style.opacity = String(done);
    // Stora M-LUNA i startbilden blir släta bokstäver i takt med att maskinen blir klar
    if (Math.abs(done - lastDone) > 0.002) {
      lastDone = done;
      dispatchEvent(new CustomEvent('mluna-build', { detail: done }));
    }
    final.style.filter = `drop-shadow(0 40px 40px var(--drop)) blur(${(1 - done) * 6}px)`;
    const lab = ease((prog - 0.9) / 0.1);
    callouts.style.opacity = String(lab);
    labels.style.opacity = String(lab);
    [...labels.children].forEach((l) => ((l as HTMLElement).style.opacity = String(lab)));
    // ljuslinje som sveper över när maskinen "slås på"
    const sc = (prog - 0.8) / 0.16;
    scan.style.opacity = sc > 0 && sc < 1 ? '1' : '0';
    scan.style.top = `${Math.max(0, Math.min(1, sc)) * 100}%`;
    if (hint) {
      const o = 1 - ease(prog / 0.1);
      hint.style.opacity = String(o);
      hint.style.pointerEvents = o < 0.05 ? 'none' : '';
    }
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (ready) return;
    ready = true;
    layout();
    progress();
    if (hint?.firstElementChild) (hint.firstElementChild as HTMLElement).style.opacity = '1';
    // klick på scrollknappen: glid mjukt ner genom maskinbygget
    hint?.addEventListener('click', () => {
      const to = pin.offsetTop + innerHeight * 0.95;
      const l = (window as any).lenis;
      if (l) l.scrollTo(to, { duration: 1.6 });
      else scrollTo({ top: to, behavior: 'smooth' });
    });
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    }).observe(pin);
  };
  callouts.style.opacity = '0';
  labels.style.opacity = '0';
  const go = () => Promise.resolve((window as any).__mlunaReady).then(start);
  img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true });

  addEventListener('scroll', progress, { passive: true });
  (window as any).lenis?.on('scroll', progress);
  addEventListener('resize', () => {
    if (ready) layout();
  });
}
