// Teknik per maskintyp, enligt tillverkarens katalog 2026 och EU MDR-översikten (2026-11-27).
// Maskiner av samma typ delar illustrationer, delar, tekniska data och resultatbilder.
// Bara uppgifter som står i katalogen. Resultatbilder med andra företags vattenmärken är bortvalda.

export type Img = { src: string; alt: string; cap?: string; plate?: boolean };
export type Graphic = 'diod' | 'ipl' | 'co2' | 'thulium' | 'qswitch' | 'piko' | 'led';
export type Tech = {
  title: string;
  lead: string;
  steps: { t: string; d: string }[];
  figure?: Img & { labels: string[] };
  graphic: Graphic;
  parts: Img[];
  specs?: { cols: { name: string; rows: [string, string][] }[] };
  results: string[];
};

const T = (cat: string, f: string) => `/images/teknik/${cat}/${f}.webp`;
const results = (cat: string, n: number) => Array.from({ length: n }, (_, i) => T(cat, `resultat-${i + 1}`));

export const tech: Record<string, Tech> = {
  diodlaser: {
    title: 'Så fungerar diodlasern',
    lead: 'Laserljus går genom huden och tas upp av hårsäckens pigment. Du väljer våglängd och storlek på ljusfläcken efter hår, hudtyp och område.',
    steps: [
      { t: 'Ljuset når hårsäcken', d: 'Handstycket skickar laserljus i 755, 808, 940 eller 1064 nm ner till hårsäcken.' },
      { t: 'Pigmentet värms upp', d: 'Melaninet i håret tar upp ljuset och värms upp, medan huden runt omkring kyls.' },
      { t: 'AI föreslår inställningar', d: 'Kameran i AI-handstycket analyserar hår och hud och föreslår behandlingsparametrar.' },
    ],
    graphic: 'diod',
    parts: [
      { src: T('diodlaser', 'handstycken-ljus'), alt: 'Två diodhandstycken med rött ljus', cap: 'Handstycken med siktljus som visar var ljusfläcken hamnar.' },
      { src: T('diodlaser', 'spetsar'), alt: 'Handstycke med fem utbytbara spetsar', cap: 'Utbytbara spetsar: Φ8 mm, 12×14, 12×24, 12×30 och 12×40 mm.' },
      { src: T('diodlaser', 'laserstav'), alt: 'Laserstav från Coherent', cap: 'Laserstav från amerikanska Coherent. Tillverkaren anger 100 miljoner skott i garanti.', plate: true },
      { src: T('diodlaser', 'handstycke-skarm'), alt: 'Handstycke med pekskärm', cap: 'Handstycke med 1,54 tum OLED-pekskärm för energi, pulsbredd och frekvens.' },
      { src: T('diodlaser', 'handstycke-spets'), alt: 'Handstycke med avtagbar spets', cap: 'Spetsen byts på några sekunder.' },
      { src: T('diodlaser', 'siktljus'), alt: 'Handstycke som lyser rött', cap: 'Rött siktljus.' },
      { src: T('diodlaser', 'har-kamera-1'), alt: 'Hårstrån i närbild', cap: 'AI-hårdetektering: kameran ser hår och hud i närbild.', plate: true },
      { src: T('diodlaser', 'har-kamera-2'), alt: 'Hårstrån i närbild, ljus hud', cap: 'Analysen ger förslag på behandlingsparametrar.', plate: true },
      { src: T('diodlaser', 'handstycke-a'), alt: 'Diodhandstycke', cap: 'Handstycken från 600 till 3000 W.' },
      { src: T('diodlaser', 'handstycke-b'), alt: 'Diodhandstycke, annan spotstorlek', cap: 'Spotstorlekar från 12×12 till 20×20 mm.' },
      { src: T('diodlaser', 'handstycke-c'), alt: 'Diodhandstycke, tredje varianten', cap: 'Kylning med kompressor eller TEC.' },
    ],
    specs: {
      cols: [
        {
          name: 'Diodlasrar i serien',
          rows: [
            ['Våglängder', '755, 808, 940 och 1064 nm (valbara)'],
            ['Effekt i handstycket', '600–3000 W, beroende på modell'],
            ['Energitäthet', '10–60 J/cm²'],
            ['Pulsbredd', '1–400 ms, beroende på modell'],
            ['Frekvens', '1–20 Hz'],
            ['Spotstorlekar', 'Φ6 mm till 20×20 mm'],
            ['Kylning', 'Kompressor eller TEC'],
            ['Laserstav', 'Coherent (USA)'],
            ['Linser', 'LIMO-kollimatorlinser (Tyskland)'],
            ['System', 'Android, wifi och Bluetooth, styrning från mobilen'],
          ],
        },
      ],
    },
    results: [],
  },

  ipl: {
    title: 'Så fungerar IPL',
    lead: 'IPL är starkt, pulserat ljus. Ett filter i handstycket väljer vilka våglängder som når huden, och därmed vad du behandlar.',
    steps: [
      { t: 'Filtret väljer ljuset', d: 'Du sätter i det filter som passar behandlingen: akne, kärl, pigment, hudton eller hår.' },
      { t: 'Ljuset tas upp', d: 'Melaninet i hårsäcken, eller blodet i kärlen, tar upp ljuset och värms upp.' },
      { t: 'Huden läker', d: 'Efter behandlingen är hårsäcken eller pigmentet skadat medan huden runt omkring är kvar.' },
    ],
    figure: {
      src: T('ipl', 'ipl-princip'),
      alt: 'Illustration: hårsäck före, under och efter IPL',
      labels: ['Före', 'Melaninet tar upp ljuset och värms upp', 'Efter'],
      plate: true,
    },
    graphic: 'ipl',
    parts: [
      { src: T('ipl', 'dpl-handstycke'), alt: 'DPL-handstycke', cap: 'DPL-handstycke med magnetiska huvuden i fem storlekar.' },
      { src: T('ipl', 'filter'), alt: 'Sex utbytbara filter i olika färger', cap: 'Utbytbara filter för olika våglängder.' },
      { src: T('ipl', 'handstycke-filter-gul'), alt: 'IPL-handstycke med gult filter', cap: 'Handstycke med filter för pigment och hudton.' },
      { src: T('ipl', 'handstycke-filter-rosa'), alt: 'IPL-handstycke med rött filter', cap: 'Handstycke med filter för hårborttagning.' },
      { src: T('ipl', 'handstycke-2'), alt: 'Handstycke för hudterapi', cap: 'Handstycken för olika behandlingar i samma maskin.' },
      { src: T('ipl', 'handstycke-3'), alt: 'Handstycke med kylning', cap: 'Serien har DPL-, NIR- och kylhandtag (−30 °C).' },
      { src: T('ipl', 'handstycke-4'), alt: 'NIR-handstycke', cap: 'NIR-handtaget ger bredspektrumljus 650–1800 nm.' },
    ],
    specs: {
      cols: [
        {
          name: 'DermaPulse DPL',
          rows: [
            ['Effekt', '4000 W (DPL 2000 W, NIR 100 W)'],
            ['Filter', '400–950 nm, 10 typer'],
            ['Energi', '1–15 J/cm²'],
            ['Pulsbredd', '1–10 ms'],
            ['Spotstorlekar', 'Φ7 mm, 10×10, 10×24, 10×40 mm'],
            ['Kylhandtag', '−30 °C'],
            ['Skärm', '15,6 tum'],
          ],
        },
        {
          name: 'Dermalux DPL',
          rows: [
            ['Effekt', '3000 W'],
            ['Filter', '430–950 nm, 6 typer'],
            ['Energi', '10–60 J/cm² (SHR 3–15 J/cm²)'],
            ['Frekvens', '1–10 Hz'],
            ['Spotstorlekar', '8×40 och 15×50 mm'],
            ['Skärm', '12,1 tum'],
            ['Mått och vikt', '470×500×1330 mm, 50 kg'],
          ],
        },
      ],
    },
    results: results('ipl', 5),
  },

  'co2-laser': {
    title: 'Så fungerar den fraktionerade CO₂-lasern',
    lead: 'CO₂-lasern (10 600 nm) behandlar huden i ett rutnät av mycket små punkter. Huden mellan punkterna är orörd och hjälper behandlingen att läka.',
    steps: [
      { t: 'Lasern i armen', d: 'Ljuset från lasern leds genom en ledad arm med sju leder fram till handstycket.' },
      { t: 'Skannern lägger mönstret', d: 'Skannern sprider punkterna i den form och storlek du väljer, upp till 20×20 mm.' },
      { t: 'Huden läker', d: 'Punkterna är mindre än 0,1 mm, och den orörda huden runt dem hjälper läkningen.' },
    ],
    graphic: 'co2',
    parts: [
      { src: T('co2-laser', 'ledad-arm'), alt: 'Ledad laserarm', cap: 'Ledad arm med sju leder från Korealab (Sydkorea).' },
      { src: T('co2-laser', 'laserror'), alt: 'Laserrör från Coherent', cap: '70 W RF-laserrör från Coherent (USA). Tillverkaren anger 30 000 timmars garanti.' },
      { src: T('co2-laser', 'skanner'), alt: 'Skannerhandstycke', cap: 'Skanner med motor från Cambridge (USA) och mer än 3000 skanningslägen.' },
      { src: T('co2-laser', 'handstycken-sma'), alt: 'Två kirurgiska handstycken', cap: 'Kirurgiska handstycken, 50 och 100 mm.' },
      { src: T('co2-laser', 'kirurgiska-handstycken'), alt: 'Handstycke i metall', cap: 'Gynekologiskt handstycke.' },
      { src: T('co2-laser', 'gyn-handstycken'), alt: 'Två gynekologiska handstycken', cap: 'Gynekologiska handstycken med 180° konisk och 45° vinklad reflektor.' },
      { src: T('co2-laser', 'reflektorer'), alt: 'Två reflektorer i mässing', cap: 'Reflektorer.' },
    ],
    specs: {
      cols: [
        {
          name: 'Fraktionerad CO₂-laser',
          rows: [
            ['Lasertyp', 'CO₂, 10 600 nm'],
            ['Max uteffekt', '70 W'],
            ['Fokusdiameter', '≤ 0,1 mm'],
            ['Pulsbredd', '0,1–10 ms'],
            ['Upprepning', '1–20 gånger'],
            ['Skanningsyta', 'Upp till 20×20 mm'],
            ['Former', 'Kvadrat, rektangel, cirkel, triangel, hexagon, ellips, linje'],
            ['Skanningsmönster', 'Standard, slumpvis, spritt'],
            ['Skärm', '12,1 tum pekskärm'],
          ],
        },
      ],
    },
    results: results('co2-laser', 5),
  },

  '1550-1927-laser': {
    title: 'Så fungerar 1927 nm och 1550 nm',
    lead: 'Våglängderna tas upp av vattnet i huden. 1927 nm verkar ytligt, i övergången mellan överhud och läderhud, och passar pigment, fina linjer och känsliga områden.',
    steps: [
      { t: 'Ytlig behandling', d: '1927 nm verkar ytligare än en CO₂-laser och tar inte bort hudens yta (icke-ablativ).' },
      { t: 'Sex mönster', d: 'Skannern lägger ljuset i halvcirkel, kvadrat, triangel, cirkel, oval eller hexagon, 2–20 mm.' },
      { t: 'Kort återhämtning', d: 'Tillverkaren anger under 24 timmars återhämtning för 1927 nm, mot 3–7 dagar för CO₂.' },
    ],
    graphic: 'thulium',
    parts: [
      { src: T('1550-1927-laser', 'handstycke'), alt: 'Handstycke för 1927 nm', cap: 'Skannerhandstycke.' },
      { src: T('1550-1927-laser', 'histologi'), alt: 'Vävnadsprov efter 1927 nm och efter CO₂', cap: 'Vävnadsprov: 1927 nm (vänster) ger liknande effekt som ytlig CO₂ (höger) men hudens yta är kvar.', plate: true },
    ],
    specs: {
      cols: [
        {
          name: '1927 nm thuliumlaser',
          rows: [
            ['Våglängd', '1927 nm'],
            ['Effekt', '1000 W (uteffekt 30 W)'],
            ['Läge', 'Enkel- och pulsläge'],
            ['Pulsbredd', '0,1–10 ms'],
            ['Skanningsstorlek', '2–20 mm'],
            ['Punktavstånd', '0,1–2,6 mm'],
            ['Skärm', '12,1 tum'],
          ],
        },
      ],
    },
    results: results('1550-1927-laser', 3),
  },

  'nd-yag-laser': {
    title: 'Så fungerar Q-switchad Nd:YAG',
    lead: 'Lasern ger mycket korta och kraftiga pulser som bryter ner pigment i huden. Kroppen tar sedan bort pigmentet själv.',
    steps: [
      { t: 'Korta pulser', d: 'Laserpulserna träffar pigmentet: 1064 nm för mörkt pigment, 532 nm för rött och orange.' },
      { t: 'Pigmentet bryts ner', d: 'Pigmentet splittras i små partiklar.' },
      { t: 'Kroppen tar bort det', d: 'Partiklarna transporteras bort med tiden och huden ljusnar.' },
    ],
    figure: {
      src: T('nd-yag-laser', 'princip'),
      alt: 'Illustration: pigment i huden bryts ner av laserpulser',
      labels: ['Pigment i huden', 'Laserpulser', 'Pigmentet splittras', 'Efter'],
    },
    graphic: 'qswitch',
    parts: [
      { src: T('nd-yag-laser', 'behandlingshuvuden-5'), alt: 'Fem behandlingshuvuden', cap: 'Behandlingshuvuden: justerbar spot, 1064 nm, 532 nm, 1320 nm kolpeeling och 755 nm fraktionerad (tillval).' },
      { src: T('nd-yag-laser', 'behandlingshuvuden-4'), alt: 'Fyra behandlingshuvuden i olika färger', cap: 'Fyra behandlingshuvuden i bordsmodellen.' },
      { src: T('nd-yag-laser', 'handstycke'), alt: 'Nd:YAG-handstycke', cap: 'Handstycke där 532 och 1064 nm växlas i samma huvud.' },
      { src: T('nd-yag-laser', 'handstycke-nara'), alt: 'Handstycke i närbild', cap: 'Justerbar spot, 1–6 mm.' },
      { src: T('nd-yag-laser', 'xenonlampa'), alt: 'Xenonlampa med förpackning', cap: 'Xenonlampa från Storbritannien, 7 mm. Tillverkaren anger 5 miljoner skott i garanti.', plate: true },
      { src: T('nd-yag-laser', 'lampa-kabel'), alt: 'Xenonlampa med kablar', cap: 'Lampan ger energin till laserstaven.', plate: true },
      { src: T('nd-yag-laser', 'laserstav'), alt: 'Laserstav, 7 mm', cap: 'Laserstav på 7 mm. Ju större stav, desto mer energi.', plate: true },
    ],
    specs: {
      cols: [
        {
          name: 'Nd:YAG bordsmodell',
          rows: [
            ['Effekt', '800 W'],
            ['Energi', '300–1000 mJ'],
            ['Våglängder', '532, 1064 och 1320 nm'],
            ['Frekvens', '1–10 Hz'],
            ['Kylning', 'Luft och vatten'],
            ['Skärm', '8 tum'],
          ],
        },
        {
          name: 'Nd:YAG med dubbelstav',
          rows: [
            ['Effekt', '1200 W'],
            ['Energi', '100–1500 mJ'],
            ['Våglängder', '532, 1064, 1320 nm, 755 nm tillval'],
            ['Frekvens', '1–10 Hz'],
            ['Spot', 'Justerbar 1–6 mm'],
            ['Skärm', '15,6 tum'],
          ],
        },
      ],
    },
    results: results('nd-yag-laser', 8),
  },

  pikosekundlaser: {
    title: 'Så fungerar pikosekundlasern',
    lead: 'En pikosekund är en biljondels sekund. Så korta pulser ger mycket hög toppeffekt och splittrar pigment i mindre partiklar än en nanosekundlaser.',
    steps: [
      { t: 'Välj våglängd efter färg', d: '1064 nm för svart, 532 nm för rött, orange och gult, 585 och 650 nm (tillval) för blått och grönt.' },
      { t: 'Mycket hög toppeffekt', d: 'Toppeffekt = energi delat med pulslängd. 600 mJ på 350 ps ger 1,7 GW.' },
      { t: 'Jämn ljusfläck', d: 'Top hat-strålprofilen fördelar energin jämnt över hela fläcken.' },
    ],
    graphic: 'piko',
    parts: [
      { src: T('pikosekundlaser', 'arm-korea'), alt: 'Ledad laserarm', cap: 'Ledad arm från Sydkorea med sju leder: hög reflektion och liten energiförlust.', plate: true },
      { src: T('pikosekundlaser', 'arm-led'), alt: 'Laserarmens led i närbild', cap: 'Armen är tillverkad i Sydkorea.', plate: true },
      { src: T('pikosekundlaser', 'skarm'), alt: 'Pikosekundlaserns skärm', cap: 'Lägen: pikosekund, lång puls, PTP, multipuls och ultralång puls.' },
      { src: T('pikosekundlaser', 'handstycke-fokus'), alt: 'Handstycke med fokuslins', cap: 'Fokuslins (Focus Array).' },
      { src: T('pikosekundlaser', 'handstycke-1'), alt: 'Handstycke i metall', cap: 'Handstycken för 1064 och 532 nm.' },
      { src: T('pikosekundlaser', 'handstycke-2'), alt: 'Handstycke med guldfärgad ring', cap: 'Färgstoffshandstycken för 585 och 650 nm finns som tillval.' },
      { src: T('pikosekundlaser', 'handstycke-3'), alt: 'Handstycke med röd ring', cap: 'Varje handstycke har sin färgmarkering.' },
      { src: T('pikosekundlaser', 'handstycke-4'), alt: 'Handstycke med röd ring', cap: 'Zoomhandstycke 2–10 mm och kollimationshandstycke 4–10 mm.' },
      { src: T('pikosekundlaser', 'handstycke-5'), alt: 'Handstycke med guldfärgad ring', cap: 'Handstyckena sitter på armens ände.' },
      { src: T('pikosekundlaser', 'handstycke-6'), alt: 'Handstycke med svart ring', cap: 'Handstycket byts efter behandling.' },
      { src: T('pikosekundlaser', 'handstycke-7'), alt: 'Handstycke med blå ring', cap: 'Handstycken för olika våglängder och spotstorlekar.' },
    ],
    specs: {
      cols: [
        {
          name: 'Ultrakort puls',
          rows: [
            ['Pulsbredd', '350 ps'],
            ['Energi', '600 mJ (1064 nm), 300 mJ (532 nm)'],
            ['Toppeffekt', '1,7 GW (1064 nm), 0,85 GW (532 nm)'],
            ['Våglängder', '1064, 532 nm, 585 och 650 nm tillval'],
            ['Spot', 'Zoom 2–10 mm, kollimation 4–10 mm'],
          ],
        },
        {
          name: 'Pikosekund',
          rows: [
            ['Pulsbredd', '450 ps'],
            ['Energi', '1500 mJ (1064 nm), 800 mJ (532 nm)'],
            ['Toppeffekt', '1,33 GW (1064 nm), 0,67 GW (532 nm)'],
            ['Frekvens', '1–10 Hz'],
            ['Spot', '2–10 mm'],
            ['Strålprofil', 'Top hat'],
          ],
        },
        {
          name: 'Pikosekund + lång puls',
          rows: [
            ['Effekt', '4500 W'],
            ['Pulsbredd', '1500 ps, lång puls 250 µs, 5–50 ms'],
            ['Energi', 'Upp till 1000 mJ (piko), 3500 mJ (multipuls)'],
            ['Lägen', 'Fem lägen'],
            ['Spot', '2–10 mm'],
            ['Skärm', '15 tum'],
          ],
        },
      ],
    },
    results: results('pikosekundlaser', 6),
  },

  'led-pdt': {
    title: 'Så fungerar LED-ljusterapi',
    lead: 'Paneler med tusentals lysdioder lyser på huden med en eller flera av sju färger, 400–700 nm. Panelerna vinklas för en stor yta eller ett mindre område.',
    steps: [
      { t: 'Välj färg', d: 'Sju färger: lila, blå, cyan, gul, orange, röd och vitt blandljus.' },
      { t: 'Välj läge', d: 'Pulserat eller kontinuerligt ljus.' },
      { t: 'Vinkla panelerna', d: 'Böj panelerna runt ansiktet eller rikta dem mot ett område.' },
    ],
    graphic: 'led',
    parts: [
      { src: T('led-pdt', 'panel-bojd'), alt: 'Böjd LED-panel', cap: 'Panelerna kan böjas för stor yta eller fokuserad behandling.' },
      { src: T('led-pdt', 'paneler'), alt: 'Fem LED-paneler i rad', cap: 'Fem paneler med lysdioder.' },
      { src: T('led-pdt', 'lysdiod'), alt: 'En röd lysdiod', cap: 'Lysdioder från Tyskland, 100 mW styck.', plate: true },
    ],
    specs: {
      cols: [
        {
          name: 'LED / PDT',
          rows: [
            ['Antal dioder', '1500 eller 3000'],
            ['Effekt', '400 eller 800 W'],
            ['Effekt per diod', '100 mW'],
            ['Våglängd', '400–700 nm'],
            ['Färger', 'Röd, blå, gul, orange, cyan, lila, vit'],
            ['Läge', 'Pulserat eller kontinuerligt'],
            ['Skärm', '8 tum pekskärm'],
          ],
        },
      ],
    },
    results: results('led-pdt', 4),
  },
};

// Tillverkarens dokument (sidan 3 i katalogen). Katalogens EC-certifikat (MDD, giltigt till 2024-05-26),
// ISO 13485 (till 2025-08-04), RoHS (gäller en annan maskin) och ARTG (annan modell, australisk återförsäljare)
// visas inte: de har gått ut eller gäller inte våra maskiner. Lägg till nya här när tillverkaren skickar dem.
export const certificates: (Img & { categories?: string[] })[] = [
  {
    src: '/images/certifikat/fda.webp',
    alt: 'Brev från amerikanska FDA om 510(k) för diodlaser',
    cap: 'FDA 510(k) K192735: diodlaser för hårborttagning, godkänd för USA 2020.',
    categories: ['diodlaser'],
  },
];
export const factory: Img[] = [
  { src: '/images/certifikat/showroom.webp', alt: 'Tillverkarens visningslokal med maskiner', cap: 'Tillverkarens visningslokal.' },
  { src: '/images/certifikat/renrum.webp', alt: 'Montering i renrum', cap: 'Montering i renrum.' },
];
