// Fjädrande rörelser med Motion (https://motion.dev, MIT).
// - Knappar: dras lite mot muspekaren (magnetiska), trycks ihop när man klickar och studsar tillbaka.
// - Maskin- och produktkort: bilden lutar mot pekaren i 3D och lyfter lite.
// Bara med mus; inget alls för den som har valt "minska rörelse".
import { animate, hover, press } from 'motion';

const SPRING = { type: 'spring', stiffness: 260, damping: 18, mass: 0.6 } as const;
const SOFT = { type: 'spring', stiffness: 160, damping: 20 } as const;

export function initMotionFx() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('mo');

  // Magnetiska knappar
  const buttons = '.btn, .pill';
  hover(buttons, (el) => {
    const btn = el as HTMLElement;
    const move = (e: PointerEvent) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      animate(btn, { x: dx * 0.22, y: dy * 0.3 }, SPRING);
    };
    btn.addEventListener('pointermove', move);
    animate(btn, { scale: 1.04 }, SPRING);
    return () => {
      btn.removeEventListener('pointermove', move);
      animate(btn, { x: 0, y: 0, scale: 1 }, { type: 'spring', stiffness: 220, damping: 9 });
    };
  });
  press(buttons, (el) => {
    animate(el, { scale: 0.93 }, { type: 'spring', stiffness: 600, damping: 22 });
    return () => animate(el, { scale: 1.04 }, { type: 'spring', stiffness: 400, damping: 8 });
  });

  // Korten: bilden lutar mot pekaren
  hover('a.card', (el) => {
    const stage = el.querySelector<HTMLElement>('.img');
    if (!stage) return;
    const move = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      animate(stage, { rotateY: px * 10, rotateX: -py * 10, y: -6, transformPerspective: 900 }, SOFT);
    };
    el.addEventListener('pointermove', move as EventListener);
    return () => {
      el.removeEventListener('pointermove', move as EventListener);
      animate(stage, { rotateY: 0, rotateX: 0, y: 0 }, { type: 'spring', stiffness: 180, damping: 12 });
    };
  });
}
