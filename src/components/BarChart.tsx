/** กราฟแท่งแบบ SVG (ไม่ใช้ไลบรารี) — ใช้ในหน้าแรกและรายงาน */
import { fmt, r2 } from '../lib/format';

export interface Series { name: string; data: number[]; color: string | ((i: number) => string) }
export function BarChart({ labels, series, h = 220, label }: { labels: string[]; series: Series[]; h?: number; label: string }) {
  const W = 640, H = h, pl = 44, pb = 26, pt = 10, pr = 8;
  const mx = Math.max(...series.flatMap((s) => s.data));
  const p10 = Math.pow(10, Math.floor(Math.log10(mx)));
  const max = (Math.ceil((mx / p10) * 2) / 2) * p10;
  const iw = W - pl - pr, ih = H - pt - pb, gw = iw / labels.length, k = series.length, bw = Math.min(26, (gw * 0.72) / k);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={label}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const v = (max * i) / 5, y = pt + ih - (ih * i) / 5;
        return (
          <g key={i}>
            <line x1={pl} x2={W - pr} y1={y} y2={y} stroke="#E2E8F0" />
            <text x={pl - 6} y={y + 4} textAnchor="end" fontSize={11} fill="#64748B">{v >= 1000 ? `${r2(v / 1000)}k` : v}</text>
          </g>
        );
      })}
      {labels.map((l, i) => {
        const cx = pl + gw * i + gw / 2;
        return (
          <g key={l}>
            {series.map((s, j) => {
              const v = s.data[i], hh = (ih * v) / max, x = cx - (k * bw) / 2 + j * bw;
              return (
                <rect key={s.name} x={x + (k > 1 ? 1 : 0)} y={pt + ih - hh} width={bw - (k > 1 ? 2 : 0)} height={hh} rx={3}
                  fill={typeof s.color === 'function' ? s.color(i) : s.color}>
                  <title>{`${l} · ${s.name}: ${fmt(v)} บาท`}</title>
                </rect>
              );
            })}
            <text x={cx} y={H - 8} textAnchor="middle" fontSize={11} fill="#64748B">{l}</text>
          </g>
        );
      })}
    </svg>
  );
}
