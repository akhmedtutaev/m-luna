// Texteffekter och scrollanimationer för hela webbplatsen, byggda med GSAP
// (SplitText, ScrambleText, ScrollTrigger). Allt startar när det kommer in i bild.
//  1. Rubriker: bokstäverna reser sig ur en mask och oskärpa, glöder rött och svalnar.
//  2. Små etiketter som "(OM OSS)": avkodas från slumptecken, som en skärm.
//  3. Brödtext: rad för rad glider upp ur oskärpa.
//  4. Bilder: avtäcks nerifrån som en ridå.
//  5. Knappar: texten rullar upp vid hovring (CSS i global.css).
// Den som valt "minska rörelse" i sin dator får vanlig text utan effekter.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const HEADINGS = 'main h1, main h2, main h3, .giant, [data-fx-chars]';
const SKIP_HEAD = '[data-words], [data-nofx], .acc-t';
const TAGS = '.tag, .cat, .t-tag, .breadcrumb, .stat-l, .tech-label';
const LINES = 'main p, main dd, main dt, main li > a, .footer p';
const SKIP_AREA = '[data-words], [data-reveal], [data-show], [data-journey], .hero, .menu, .edu, .acc-body';
const PICS = '.promise-pic img, .photo img, .pics img, .photo-grid img';
const ROLL = '.btn, .pill, .mail button';

const EASE = 'expo.out';
const onEnter = (el: Element, fn: () => void) =>
  ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: fn });

/** Delar rubriken i bokstäver; ger tillbaka en funktion som spelar effekten (kan spelas om). */
function heading(el: HTMLElement) {
  const split = SplitText.create(el, { type: 'words,chars', mask: 'words', charsClass: 'fx-c', aria: 'auto' });
  const hidden = { yPercent: 110, rotate: 6, opacity: 0, filter: 'blur(8px)', color: 'var(--red)' };
  gsap.set(split.chars, hidden);
  return () => {
    gsap.killTweensOf(split.chars);
    gsap.set(split.chars, hidden);
    gsap
      .timeline()
      .to(split.chars, { yPercent: 0, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: EASE, stagger: 0.022 })
      .to(split.chars, { color: '', duration: 1.2, ease: 'power2.out', stagger: 0.015, clearProps: 'color,filter' }, 0.35)
      // Masken behövs bara under intåget; sen får bokstäverna hoppa fritt (hovereffekten)
      .add(() => split.masks.forEach((m) => ((m as HTMLElement).style.overflow = 'visible')));
  };
}

function scramble(el: HTMLElement) {
  if (el.children.length) return; // bara ren text, så länkar inte tappas
  const text = el.textContent || '';
  gsap.set(el, { opacity: 0 });
  onEnter(el, () => {
    gsap.set(el, { opacity: 1 });
    gsap.to(el, {
      duration: 1,
      ease: 'none',
      scrambleText: { text, chars: 'M-LUNA0123456789<>/#%*+=', revealDelay: 0.25, speed: 0.6 },
    });
  });
}

function lines(el: HTMLElement) {
  SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    aria: 'auto',
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 100,
        opacity: 0,
        filter: 'blur(6px)',
        duration: 1,
        ease: EASE,
        stagger: 0.08,
        onComplete: () => self.masks.forEach((m) => ((m as HTMLElement).style.overflow = 'visible')),
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }),
  });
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

export function initFx(lenis?: { on: (e: string, f: () => void) => void } | null) {
  document.querySelectorAll<HTMLElement>(ROLL).forEach(rollText);
  if (reduce) return;
  if (lenis) lenis.on('scroll', ScrollTrigger.update);

  // Vänta tills typsnitten finns och laddningsskärmen har gått undan
  Promise.all([document.fonts.ready, (window as any).__mlunaReady]).then(() => {
    // Startsidans rubrik tänds direkt
    document.querySelectorAll<HTMLElement>('.hero-title').forEach((el) => gsap.delayedCall(0.3, heading(el)));

    document.querySelectorAll<HTMLElement>(HEADINGS).forEach((el) => {
      if (el.matches(SKIP_HEAD) || el.closest('.hero-title, [data-words]')) return;
      const play = heading(el);
      if (el.hasAttribute('data-fx-manual')) {
        // Visningsytan tänder sina rubriker varje gång de byts in
        new MutationObserver(() => el.classList.contains('fx-in') && play()).observe(el, {
          attributes: true,
          attributeFilter: ['class'],
        });
        if (el.classList.contains('fx-in')) play();
      } else onEnter(el, play);
    });

    document.querySelectorAll<HTMLElement>(TAGS).forEach((el) => {
      if (el.closest('[data-show]')) return;
      el.classList.add('fx-tag');
      scramble(el);
    });

    document.querySelectorAll<HTMLElement>(LINES).forEach((el) => {
      if (el.matches('.fx-tag') || el.closest(SKIP_AREA) || el.closest(HEADINGS)) return;
      lines(el);
    });

    document.querySelectorAll<HTMLElement>(PICS).forEach((img) =>
      gsap.fromTo(
        img,
        { clipPath: 'inset(100% 0% 0% 0%)', filter: 'blur(10px) saturate(0)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          filter: 'blur(0px) saturate(1)',
          duration: 1.4,
          ease: 'expo.inOut',
          clearProps: 'filter,clipPath',
          scrollTrigger: { trigger: img, start: 'top 90%', once: true },
        },
      ),
    );

    // Startbildens maskin stiger upp ur ljuset
    const machine = document.querySelector('.hero-machine');
    if (machine)
      gsap.from(machine, { opacity: 0, filter: 'blur(14px) brightness(2)', duration: 1.8, ease: EASE, delay: 0.15, clearProps: 'filter' });

    // Stora "BEGÄR OFFERT" längst ner dras isär när man scrollar fram
    document.querySelectorAll<HTMLElement>('.cta .giant').forEach((el) =>
      gsap.fromTo(
        el,
        { letterSpacing: '-0.09em' },
        { letterSpacing: '0.01em', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center 55%', scrub: 0.6 } },
      ),
    );

    ScrollTrigger.refresh();
  });
}
