// Maskinen i startbilden byggs ihop när man scrollar, efter idén på animejs.com.
// Anime.js (https://animejs.com, MIT).
// 1. När sidan öppnas ritas en ritning av QDTM-36 upp, med pilar till delarna, och bitarna svävar isär.
// 2. När man scrollar flyger bitarna på plats nerifrån och upp, ritningen tonar bort
//    och en ljuslinje sveper över maskinen när den "slås på".
// 3. När maskinen är klar släpper startbilden och sidan scrollar vidare.
import { animate, createTimeline, onScroll, stagger, svg, utils } from 'animejs';

export function initMachineBuild() {
  const pin = document.querySelector<HTMLElement>('[data-build-pin]');
  const build = pin?.querySelector<HTMLElement>('[data-build]');
  if (!pin || !build) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const slices = [...build.querySelectorAll<HTMLElement>('.slices i')];
  const n = slices.length;
  const rand = utils.createSeededRandom(7);
  // Var bit börjar isärdragen: åt sidan, uppåt eller nedåt, lite vriden
  const spread = slices.map((_, i) => {
    const side = i % 2 ? 1 : -1;
    return {
      x: side * (8 + rand(0, 18)),
      y: (i - (n - 1) / 2) * 7 + rand(-6, 6),
      r: side * rand(1, 5),
    };
  });
  slices.forEach((el, i) =>
    utils.set(el, {
      translateX: `${spread[i].x}%`,
      translateY: `${spread[i].y}px`,
      rotate: spread[i].r,
      opacity: 0.2,
    }),
  );

  const bp = build.querySelector<HTMLElement>('.bp')!;
  const grid = build.querySelector<HTMLElement>('.bp-grid')!;
  const callouts = build.querySelector<SVGElement>('.callouts')!;
  const labels = build.querySelector<HTMLElement>('.labels')!;
  const hint = pin.querySelector<HTMLElement>('.build-hint');
  const lines = svg.createDrawable(build.querySelectorAll('.callouts path'));

  // 1. Intro när laddningsskärmen har gått undan
  Promise.resolve((window as any).__mlunaReady).then(() => {
    const intro = createTimeline({ defaults: { ease: 'outExpo' } });
    intro
      .add(grid, { opacity: [0, 1], duration: 1200 }, 0)
      .add(bp, { clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)'], duration: 1600, ease: 'inOutQuad' }, 0)
      .add(build.querySelector('.slices')!, { opacity: [0, 1], duration: 900 }, 500)
      .add(lines, { draw: ['0 0', '0 1'], duration: 900, delay: stagger(140) }, 900)
      .add(build.querySelectorAll('.callouts circle'), { opacity: [0, 1], scale: [0, 1], duration: 400, delay: stagger(140) }, 900)
      .add(labels.children, { opacity: [0, 1], translateX: [-8, 0], duration: 600, delay: stagger(140) }, 1300);
    if (hint) intro.add(hint.firstElementChild!, { opacity: [0, 1], duration: 800 }, 1700);

    // Bitarna svävar lugnt medan de väntar
    animate(build.querySelector('.slices')!, { translateY: [-5, 5], duration: 2600, ease: 'inOutSine', loop: true, alternate: true });
  });

  // 2. Bygget, styrt av scrollen
  const tl = createTimeline({
    defaults: { ease: 'inOutCubic' },
    autoplay: onScroll({ target: pin, enter: 'top top', leave: 'bottom bottom', sync: 0.35 }),
  });
  tl.add(
    slices,
    {
      translateX: '0%',
      translateY: '0px',
      rotate: 0,
      opacity: 1,
      duration: 600,
      delay: stagger(40, { from: 'last' }),
    },
    0,
  )
    .add([callouts, labels], { opacity: [1, 0], duration: 250 }, 350)
    .add(bp, { opacity: [1, 0.12], duration: 300 }, 550)
    .add(grid, { filter: ['opacity(1)', 'opacity(0)'], duration: 300 }, 650)
    .add(build.querySelector('.scan')!, { top: ['0%', '100%'], opacity: [{ to: 1, duration: 60 }, { to: 1, duration: 180 }, { to: 0, duration: 60 }], duration: 300, ease: 'inOutSine' }, 900)
    .add(bp, { opacity: 0, duration: 150 }, 1150);
  if (hint) tl.add(hint, { opacity: 0, duration: 120 }, 0);
}
