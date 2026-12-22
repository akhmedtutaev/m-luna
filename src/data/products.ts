// Fillers och exosomer, hämtade från den gamla webbplatsen (products.json).
import raw from './products.json';

export type Product = {
  kind: 'filler' | 'exosom';
  slug: string;
  name: string;
  brand: string;
  attrs: [string, string][];
  summary: string;
  card: string;
  sections: { heading: string; text: string[] }[];
  note: string | null;
  image: string;
};

export const products = raw as unknown as Product[];
export const fillers = products.filter((p) => p.kind === 'filler');
export const exosomes = products.filter((p) => p.kind === 'exosom');
export const productUrl = (p: Product) => `/${p.kind === 'filler' ? 'fillers' : 'exosomer'}/${p.slug}`;
export const family = (p: Product) => p.attrs.find(([k]) => k === 'Produktfamilj')?.[1] ?? '';
