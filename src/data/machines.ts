// Maskinsortiment enligt leverantörens katalog "EU MDR Model" (2026-11-27).
// Lägg till, ta bort eller ändra maskiner här – sidorna byggs automatiskt.

export type Category = {
  slug: string;
  name: string;
  /** En mening för kort och kategorisida. */
  intro: string;
};

export type Machine = {
  slug: string;
  model: string;
  category: string;
  /** Det som står om maskinen i katalogen. */
  features: string[];
  image: string;
};

export const categories: Category[] = [
  {
    slug: 'diodlaser',
    name: 'Diodlaser för hårborttagning',
    intro: 'Diodlasrar för hårborttagning, med ett eller två handstycken.',
  },
  {
    slug: 'ipl',
    name: 'IPL (Intense Pulsed Light)',
    intro: 'IPL-maskiner för klinikbruk, golvmodeller och bordsmodeller.',
  },
  {
    slug: 'co2-laser',
    name: 'Fraktionerad CO₂-laser',
    intro: 'Fraktionerade CO₂-lasrar med ledad arm.',
  },
  {
    slug: '1550-1927-laser',
    name: '1550 nm och 1927 nm laser',
    intro: 'Lasrar med 1550 nm, eller 1927 nm och 1550 nm i samma maskin.',
  },
  {
    slug: 'nd-yag-laser',
    name: 'Q-switchad Nd:YAG-laser',
    intro: 'Q-switchade Nd:YAG-lasrar i golv- och bordsutförande.',
  },
  {
    slug: 'pikosekundlaser',
    name: 'Pikosekundlaser',
    intro: 'Pikosekundlasrar med ledad arm.',
  },
  {
    slug: 'led-pdt',
    name: 'LED / PDT hudterapi',
    intro: 'LED-ljusterapi (PDT) med en eller två behandlingspaneler.',
  },
];

const m = (
  slug: string,
  model: string,
  category: string,
  features: string[] = [],
): Machine => ({ slug, model, category, features, image: `/images/m/${slug}/main.webp` });

export const machines: Machine[] = [
  m('qdtm-02', 'QDTM-02', 'diodlaser', ['2 handstycken', 'Android-system']),
  m('qdtm-08', 'QDTM-08', 'diodlaser', ['1 handstycke', 'Android-system']),
  m('qdtm-09', 'QDTM-09', 'diodlaser', ['1 handstycke']),
  m('qdtm-32', 'QDTM-32', 'diodlaser', [
    '1 handstycke',
    'Utbytbara behandlingshuvuden',
    'AI-detekterande behandlingshuvud',
    'Android-system',
  ]),
  m('qdtm-35', 'QDTM-35', 'diodlaser', ['2 handstycken', 'Android-system']),
  m('qdtm-36', 'QDTM-36', 'diodlaser', [
    '1 handstycke',
    'AI-detekterande behandlingshuvud',
    'Android-system',
  ]),

  m('qitm-13', 'QITM-13', 'ipl', ['Golvmodell']),
  m('qitm-15', 'QITM-15', 'ipl', ['Golvmodell']),
  m('qitm-16', 'QITM-16', 'ipl', ['Golvmodell']),
  m('qitm-18', 'QITM-18', 'ipl', ['Golvmodell']),
  m('qitm-17', 'QITM-17', 'ipl', ['Bordsmodell']),
  m('qitm-19', 'QITM-19', 'ipl', ['Bordsmodell']),
  m('qitm-20', 'QITM-20', 'ipl', ['Bordsmodell']),
  m('qitm-21', 'QITM-21', 'ipl', ['Bordsmodell']),

  m('qchf-09', 'QCHF-09', 'co2-laser'),
  m('qchf-10', 'QCHF-10', 'co2-laser'),
  m('qchf-03', 'QCHF-03', 'co2-laser'),

  m('qxhf-01', 'QXHF-01', '1550-1927-laser', ['1550 nm laser']),
  m('qxhf-02', 'QXHF-02', '1550-1927-laser', ['1550 nm laser']),
  m('qthf-03', 'QTHF-03', '1550-1927-laser', ['1927 nm + 1550 nm laser']),

  m('qnhf-19', 'QNHF-19', 'nd-yag-laser'),
  m('qnhf-15', 'QNHF-15', 'nd-yag-laser'),
  m('qlqw-01', 'QLQW-01', 'nd-yag-laser'),
  m('qlqw-02', 'QLQW-02', 'nd-yag-laser'),
  m('qlqw-04', 'QLQW-04', 'nd-yag-laser'),
  m('qlqw-06', 'QLQW-06', 'nd-yag-laser'),
  m('qlqw-03', 'QLQW-03', 'nd-yag-laser'),
  m('qlqw-05', 'QLQW-05', 'nd-yag-laser'),

  m('qlhf-01', 'QLHF-01', 'pikosekundlaser'),
  m('qlhf-02', 'QLHF-02', 'pikosekundlaser'),
  m('qlhf-03', 'QLHF-03', 'pikosekundlaser'),

  m('qlxy-09', 'QLXY-09', 'led-pdt', ['En behandlingspanel']),
  m('qlxy-09-dubbel', 'QLXY-09 Dubbel', 'led-pdt', ['Två behandlingspaneler']),
  m('qlxy-10', 'QLXY-10', 'led-pdt', ['En behandlingspanel']),
];

export const categoryOf = (slug: string) => categories.find((c) => c.slug === slug)!;
export const machinesIn = (slug: string) => machines.filter((x) => x.category === slug);

// Alla bilder per maskin från bildgalleriet: utklipp (main, vinklar, delar) och foton.
import gallery from './machine-images.json';
export type MachineImages = { main: string; angles: string[]; parts: string[]; photos: string[] };
export const imagesOf = (slug: string) => (gallery as Record<string, MachineImages>)[slug];
