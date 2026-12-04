import { angka } from "@/lib/format";

const TZ = process.env.ZONA_WAKTU || "Asia/Jakarta";
const pendek = (d) => new Intl.DateTimeFormat("id-ID", { timeZone: TZ, day: "numeric", month: "short" }).format(new Date(d));

/**
 * Grafik tren sederhana (SVG, tanpa library). points: [{t, v}] urut waktu naik.
 * band: [lo, hi] rentang acuan yang diarsir (mis. HR istirahat 60-100).
 */
export default function TrendChart({ title, unit, points, band, digits = 0 }) {
  const pts = points.filter((p) => p.v !== null && p.v !== undefined && Number.isFinite(Number(p.v)));
  if (pts.length < 2) {
    return (
      <div className="card chart">
        <h2>{title}</h2>
        <p className="empty">Grafik muncul setelah ada minimal 2 pemeriksaan.</p>
      </div>
    );
  }
  const W = 600, H = 200, L = 40, R = 16, T = 16, B = 30;
  const vals = pts.map((p) => Number(p.v));
  let lo = Math.min(...vals, ...(band || [])), hi = Math.max(...vals, ...(band || []));
  const pad = Math.max(2, (hi - lo) * 0.15);
  lo = Math.max(0, Math.floor((lo - pad) / 5) * 5);
  hi = Math.ceil((hi + pad) / 5) * 5;
  const x = (i) => L + (pts.length === 1 ? 0 : (i * (W - L - R)) / (pts.length - 1));
  const y = (v) => T + ((hi - v) * (H - T - B)) / (hi - lo || 1);
  const ticks = [lo, (lo + hi) / 2, hi].map((v) => Math.round(v));
  const every = Math.ceil(pts.length / 6);
  const last = pts[pts.length - 1];
  return (
    <div className="card chart">
      <h2>{title}</h2>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: terakhir ${angka(last.v, digits, unit)}`}>
        {band && <rect className="band" x={L} width={W - L - R} y={y(band[1])} height={y(band[0]) - y(band[1])} rx="4" />}
        {ticks.map((v) => (
          <g key={v}>
            <line className="ax" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
            <text x={L - 6} y={y(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        <polyline className="ln" points={pts.map((p, i) => `${x(i)},${y(p.v)}`).join(" ")} />
        {pts.map((p, i) => (
          <g key={i}>
            <circle className={i === pts.length - 1 ? "dot last" : "dot"} cx={x(i)} cy={y(p.v)} r={i === pts.length - 1 ? 5 : 3.5}>
              <title>{`${pendek(p.t)}: ${angka(p.v, digits, unit)}`}</title>
            </circle>
            {(i % every === 0 || i === pts.length - 1) && (
              <text x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === pts.length - 1 ? "end" : "middle"}>{pendek(p.t)}</text>
            )}
          </g>
        ))}
        <text className="val" x={x(pts.length - 1)} y={y(last.v) - 10} textAnchor="end">{angka(last.v, digits, unit)}</text>
      </svg>
      {band && <p className="note">Area hijau: rentang acuan {band[0]}–{band[1]} {unit}.</p>}
    </div>
  );
}
