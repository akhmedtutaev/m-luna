// Flytande ljustrådar bakom sidrubriken (idé från React Bits "Threads", gjort i vanlig canvas).
// Används på Begär offert och i sidtoppen på Kontakt, Om M-Luna, Produkter och Integritetspolicy.
// Följer musen lite, stannar när den inte syns, byter färg med dag/natt-läget.
export function initThreads() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLCanvasElement>('[data-threads]').forEach((cv) => {
    if (cv.dataset.on) return;
    cv.dataset.on = '1';
    const ctx = cv.getContext('2d')!;
    let W = 0,
      H = 0,
      dpr = 1,
      mx = 0.5,
      my = 0.5,
      tx = 0.5,
      ty = 0.5,
      run = true,
      raf = 0;
    const col = () => getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#e0352b';
    let C = col();
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
    };
    const N = 22;
    const draw = (t: number) => {
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = document.documentElement.dataset.theme === 'light' ? 'multiply' : 'lighter';
      const time = t / 1000;
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1);
        ctx.beginPath();
        const base = H * (0.35 + k * 0.45);
        for (let x = 0; x <= W; x += 8) {
          const u = x / W;
          const pull = Math.exp(-((u - mx) ** 2) * 14) * (my - 0.5) * H * 0.35;
          const y =
            base +
            Math.sin(u * 5 + time * 0.5 + k * 2.4) * H * 0.07 +
            Math.sin(u * 11 - time * 0.8 + k * 6) * H * 0.025 +
            pull * (0.4 + k);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = C;
        ctx.globalAlpha = 0.1 + 0.22 * Math.sin(k * Math.PI);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (run) raf = requestAnimationFrame(draw);
    };
    size();
    addEventListener('resize', size);
    cv.parentElement!.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
    });
    new IntersectionObserver(([e]) => {
      run = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (run) raf = requestAnimationFrame(draw);
    }).observe(cv);
    new MutationObserver(() => (C = col())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  });
}
