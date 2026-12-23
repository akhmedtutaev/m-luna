// Eclipse-läget (mörkt): en tunn, levande eldring runt fullmånen.
// Samma ritning används i menyns dag/natt-knapp och i stora M-LUNA längst ner, så de ser exakt likadana ut.

/** Hur mycket av ringen som syns för en månfas t (0.374 = skära i ljust läge, 1 = fullmåne i mörkt) */
export const ringAlpha = (t: number) => Math.max(0, Math.min(1, (t - 0.55) / 0.45));

type Cache = { c: HTMLCanvasElement | null; key: string };
export const newRingCache = (): Cache => ({ c: null, key: '' });

// Det som står still (korona, varm kant, mjukt sken) ritas en gång och sparas
function base(R: number, px: number, cache: Cache) {
  const key = R.toFixed(1) + '|' + px;
  if (cache.c && cache.key === key) return cache.c;
  const S = Math.ceil(R * 2.8 + 12 * px);
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g2 = c.getContext('2d')!;
  const m = S / 2;
  const glow = Math.max(R * 0.32, 4 * px);
  const g = g2.createRadialGradient(m, m, R, m, m, R + glow);
  g.addColorStop(0, 'rgba(255,110,30,0.42)');
  g.addColorStop(0.35, 'rgba(255,80,20,0.12)');
  g.addColorStop(1, 'rgba(255,60,10,0)');
  g2.fillStyle = g;
  g2.beginPath();
  g2.arc(m, m, R + glow, 0, Math.PI * 2);
  g2.arc(m, m, R, 0, Math.PI * 2, true);
  g2.fill();
  const limb = g2.createRadialGradient(m, m, R * 0.72, m, m, R);
  limb.addColorStop(0, 'rgba(255,150,70,0)');
  limb.addColorStop(0.6, 'rgba(255,135,55,0.12)');
  limb.addColorStop(0.88, 'rgba(255,120,40,0.38)');
  limb.addColorStop(1, 'rgba(255,110,30,0.75)');
  g2.fillStyle = limb;
  g2.beginPath();
  g2.arc(m, m, R, 0, Math.PI * 2);
  g2.fill();
  g2.shadowColor = 'rgba(255,90,20,0.9)';
  g2.shadowBlur = Math.max(R * 0.12, 2 * px);
  g2.strokeStyle = 'rgba(255,140,50,0.8)';
  g2.lineWidth = Math.max(R * 0.03, 0.8 * px);
  g2.beginPath();
  g2.arc(m, m, R, 0, Math.PI * 2);
  g2.stroke();
  cache.c = c;
  cache.key = key;
  return c;
}

/**
 * Rita eldringen runt en måne med mitt (cx, cy) och radie R (i canvasens pixlar).
 * t = månfas, px = canvasens pixlar per CSS-pixel (för att linjerna inte ska bli för tunna i liten storlek).
 */
export function drawEclipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, t: number, px: number, cache: Cache) {
  const a = ringAlpha(t);
  if (a <= 0 || R <= 0) return;
  const tm = performance.now() / 1000;
  const b = base(R, px, cache);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.drawImage(b, cx - b.width / 2, cy - b.height / 2);
  // flimrande eld: korta bågar som blir ljusare och mörkare i vandrande vågor
  ctx.lineCap = 'round';
  const N = R > 40 ? 96 : 48;
  for (let i = 0; i < N; i++) {
    const k = (i / N) * 96; // samma vågmönster oavsett antal bågar
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1.1) / N) * Math.PI * 2;
    const v = Math.max(0, Math.min(1,
      0.55 + 0.3 * Math.sin(k * 0.37 + tm * 2.1) * Math.sin(k * 0.11 - tm * 1.3 + 1) +
      0.15 * Math.sin(k * 0.9 - tm * 4.7)));
    ctx.globalAlpha = a * (0.25 + 0.75 * v);
    ctx.strokeStyle = `rgb(255,${Math.round(130 + 70 * v)},${Math.round(45 + 40 * v)})`;
    ctx.lineWidth = Math.max(R * (0.024 + 0.012 * v), (0.9 + 0.5 * v) * px);
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a1);
    ctx.stroke();
  }
  ctx.globalAlpha = a * 0.85;
  ctx.strokeStyle = 'rgb(255,236,200)';
  ctx.lineWidth = Math.max(0.8, R * 0.008, 0.45 * px);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
