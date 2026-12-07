// Grafik rekaman EKG di "kertas EKG" (SVG, satuan = mm), sama dengan lembar 1 PDF:
// 25 mm/detik, 10 mm/mV, kotak kecil 1 mm, kotak besar 5 mm, pulsa kalibrasi 1 mV di tiap baris.
const MM_PER_S = 25;
const MM_PER_MV = 10;
const ROW = 30;          // tinggi satu baris (mm)
const CAL_W = 7;         // ruang pulsa kalibrasi di awal baris (mm)
const PAD = 1;

function pulsa(x, base) {
  // 1 mV = 10 mm, lebar 0,2 s = 5 mm
  return `M${x},${base} h1 v-10 h5 v10 h1`;
}

function jejak(cell, fs, x0, base) {
  const lim = (ROW * 0.6) / MM_PER_MV;            // batas tampilan per baris (mV), sama dengan PDF
  const step = MM_PER_S / fs;
  let d = "";
  for (let i = 0; i < cell.y.length; i++) {
    const mv = Math.max(-lim, Math.min(lim, cell.y[i] / 1000));
    d += `${i ? "L" : "M"}${(x0 + i * step).toFixed(2)},${(base - mv * MM_PER_MV).toFixed(2)}`;
  }
  return d;
}

export default function EcgPaper({ g }) {
  const fs = g.fs;
  const dur = Math.max(...g.cells.map((c) => c.t + c.y.length / fs));
  const W = PAD + CAL_W + dur * MM_PER_S + PAD + 1;
  const H = g.rows * ROW;
  const baseOf = (r) => r * ROW + ROW * 0.62;
  return (
    <div className="ecg-scroll">
      <svg className="ecg" viewBox={`0 0 ${W.toFixed(1)} ${H}`} role="img"
        aria-label={`Grafik rekaman EKG, ${g.cells.length} potongan lead`}>
        <defs>
          <pattern id="ecg-grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M1 0V5M2 0V5M3 0V5M4 0V5M0 1H5M0 2H5M0 3H5M0 4H5" stroke="#f5c6cc" strokeWidth="0.08" />
            <path d="M0 0H5M0 0V5" stroke="#eb98a3" strokeWidth="0.22" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="#fffafa" />
        <rect width={W} height={H} fill="url(#ecg-grid)" />
        {Array.from({ length: g.rows }, (_, r) => (
          <path key={r} d={pulsa(PAD, baseOf(r))} fill="none" stroke="#1d2330" strokeWidth="0.3" strokeLinejoin="round" />
        ))}
        {g.cells.map((c, i) => {
          const x0 = PAD + CAL_W + c.t * MM_PER_S;
          const base = baseOf(c.r);
          return (
            <g key={i}>
              {c.t > 0 && <path d={`M${x0},${base - 3}V${base + 3}`} stroke="#1d2330" strokeWidth="0.3" />}
              <path d={jejak(c, fs, x0, base)} fill="none" stroke="#1d2330" strokeWidth="0.32"
                strokeLinejoin="round" strokeLinecap="round" />
              <text x={x0 + 1.2} y={base - ROW * 0.58 + 3.6} fontSize="3.4" fontWeight="700" fill="#1d2330">{c.l}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
