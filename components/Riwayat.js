import TrendChart from "./TrendChart";
import { DxBadge } from "./ui";
import { angka, durasi, hari, tanggal } from "@/lib/format";

export default function Riwayat({ sesi, linkBase = "/sesi" }) {
  if (!sesi.length) {
    return (
      <div className="card empty">
        Belum ada hasil pemeriksaan yang tersimpan. Hasil muncul di sini beberapa saat setelah pemeriksaan
        (alat perlu tersambung ke internet).
      </div>
    );
  }
  const [t] = sesi;
  const naik = [...sesi].reverse().slice(-30);
  return (
    <div className="stack">
      <section className="card">
        <div className="label">Pemeriksaan terakhir · {hari(t.mulai_at)}, {tanggal(t.mulai_at)}</div>
        <div className="latest" style={{ marginTop: 12 }}>
          <div>
            <div className="bpm num"><b>{angka(t.hr_mean)}</b><span>bpm</span></div>
            <div style={{ marginTop: 8 }}><DxBadge text={t.dx_ringkas} /></div>
          </div>
          <div className="stats num">
            <div className="stat"><div className="v">{angka(t.hr_min)}–{angka(t.hr_max)}</div><div className="k">HR min–maks (bpm)</div></div>
            <div className="stat"><div className="v">{angka(t.rmssd, 0, "ms")}</div><div className="k">HRV (RMSSD)</div></div>
            <div className="stat"><div className="v">{durasi(t.durasi_s)}</div><div className="k">Durasi rekam</div></div>
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <a className="btn small" href={`${linkBase}/${t.id}`}>Lihat detail &amp; PDF</a>
        </div>
      </section>

      <div className="grid2">
        <TrendChart title="Detak jantung rata-rata" unit="bpm" band={[60, 100]}
          points={naik.map((s) => ({ t: s.mulai_at, v: s.hr_mean }))} />
        <TrendChart title="HRV (RMSSD)" unit="ms"
          points={naik.map((s) => ({ t: s.mulai_at, v: s.rmssd }))} />
      </div>

      <section className="card">
        <h2>Riwayat pemeriksaan ({sesi.length})</h2>
        <ul className="list">
          {sesi.map((s) => (
            <li key={s.id}>
              <a className="row" href={`${linkBase}/${s.id}`}>
                <div className="d"><b>{tanggal(s.mulai_at)}</b><span>{s.mode === 10 ? "12 lead" : "7 lead"} · {durasi(s.durasi_s)} menit</span></div>
                <div className="m num"><b>{angka(s.hr_mean)}</b><span>bpm</span></div>
                <div className="m r num"><b>{angka(s.rmssd)}</b><span>RMSSD ms</span></div>
                <div className="dx"><DxBadge text={s.dx_ringkas} /></div>
                <div className="chev">›</div>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
