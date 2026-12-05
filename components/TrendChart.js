import { angka } from "@/lib/format";

const TZ = process.env.ZONA_WAKTU || "Asia/Jakarta";
const pendek = (d) => new Intl.DateTimeFormat("id-ID", { timeZone: TZ, day: "numeric", month: "short" }).format(new Date(d)).replace(".", "");

// kurva halus (Catmull-Rom -> Bezier) supaya grafik tidak patah-patah
function smooth(p) {
  if (p.length < 3) return p.map((q, i) => `${i ? "L" : "M"}${q[0]},${q[1]}`).join(" ");
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${c[0]},${c[1]}`;
  }
  return d;
}

/** points: [{t, v}] urut waktu naik. band: [lo, hi] rentang normal yang diarsir. */
export default function TrendChart({ title, unit, points, band, color = "var(--brand)", hint }) {
  const pts = points.filter((p) => p.v !== null && p.v !== undefined && Number.isFinite(Number(p.v)));
  if (pts.length < 2) {
    return (
      <div className="card chart">
        <div className="title"><h3>{title}</h3></div>
        <p className="hint">Grafik akan muncul setelah Anda punya minimal 2 pemeriksaan.</p>
      </div>
    );
  }
  const W = 560, H = 190, L = 34, R = 18, T = 22, B = 28;
  const vals = pts.map((p) => Number(p.v));
  let lo = Math.min(...vals, ...(band || [])), hi = Math.max(...vals, ...(band || []));
  const pad = Math.max(4, (hi - lo) * 0.18);
  lo = Math.max(0, Math.floor((lo - pad) / 10) * 10);
  hi = Math.ceil((hi + pad) / 10) * 10;
  const x = (i) => L + (i * (W - L - R)) / (pts.length - 1);
  const y = (v) => T + ((hi - v) * (H - T - B)) / (hi - lo || 1);
  const xy = pts.map((p, i) => [x(i), y(p.v)]);
  const ticks = [lo, Math.round((lo + hi) / 2), hi];
  const every = Math.ceil(pts.length / 5);
  const last = pts[pts.length - 1];
  const line = smooth(xy);
  return (
    <div className="card chart">
      <div className="title"><h3>{title}</h3><span>{pts.length} pemeriksaan terakhir</span></div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: terakhir ${angka(last.v, 0, unit)}`}>
        {band && <rect className="band" x={L} width={W - L - R} y={y(band[1])} height={y(band[0]) - y(band[1])} rx="8" />}
        <g className="grid">
          {ticks.map((v) => <line key={v} x1={L} x2={W - R} y1={y(v)} y2={y(v)} />)}
        </g>
        {ticks.map((v) => <text key={v} x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text>)}
        {!band && <path className="area" fill={color} d={`${line} L${xy[xy.length - 1][0]},${H - B} L${xy[0][0]},${H - B} Z`} />}
        <path className="ln" stroke={color} d={line} />
        {xy.map(([px, py], i) => (
          <circle key={i} className="pt" fill={color} cx={px} cy={py} r={i === xy.length - 1 ? 6 : 4}>
            <title>{`${pendek(pts[i].t)}: ${angka(pts[i].v, 0, unit)}`}</title>
          </circle>
        ))}
        {pts.map((p, i) => (i % every === 0 || i === pts.length - 1) && (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === pts.length - 1 ? "end" : "middle"}>{pendek(p.t)}</text>
        ))}
        <text className="val" x={xy[xy.length - 1][0]} y={xy[xy.length - 1][1] - 13} textAnchor="end">{angka(last.v, 0, unit)}</text>
      </svg>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
