import TrendChart from "./TrendChart";
import { Chip, Icon } from "./ui";
import { angka, artiBpm, durasi, jam, status, tanggalPanjang, tglKotak } from "@/lib/format";

function Gauge({ hr }) {
  if (hr == null) return null;
  const MIN = 40, MAX = 140;
  const pos = (v) => `${((Math.min(MAX, Math.max(MIN, v)) - MIN) / (MAX - MIN)) * 100}%`;
  return (
    <div className="gauge" aria-hidden="true">
      <div className="bar">
        <div className="ok" style={{ left: pos(60), width: `calc(${pos(100)} - ${pos(60)})` }} />
        <div className="dot" style={{ left: pos(hr) }} />
      </div>
      <div className="scale"><span>Lambat</span><span>Normal 60–100</span><span>Cepat</span></div>
    </div>
  );
}

export default function Riwayat({ sesi, linkBase = "/sesi", admin = false }) {
  if (!sesi.length) {
    return (
      <div className="card empty">
        <div className="ic"><Icon name="receipt" size={26} /></div>
        <h3>Belum ada hasil pemeriksaan</h3>
        <p style={{ margin: 0 }}>Hasil akan muncul di sini beberapa saat setelah pemeriksaan selesai.</p>
      </div>
    );
  }
  const [t] = sesi;
  const st = status(t.dx_ringkas);
  const naik = [...sesi].reverse().slice(-20);
  return (
    <>
      <section className="card hero">
        <div>
          <div className="when"><Icon name="calendar" size={16} />{admin ? "Pemeriksaan terakhir" : "Pemeriksaan terakhir Anda"} · {tanggalPanjang(t.mulai_at)}, {jam(t.mulai_at)}</div>
          <div className="bpm">
            <div className="ic"><Icon name="heart" size={28} /></div>
            <div>
              <div className="lbl">Detak jantung rata-rata</div>
              <b className="num">{angka(t.hr_mean)}</b><small>bpm</small>
            </div>
          </div>
          <Gauge hr={t.hr_mean} />
          <p className="verdict">{artiBpm(t.hr_mean)}</p>
        </div>
        <div>
          <div style={{ marginBottom: 12 }}><Chip dx={t.dx_ringkas} /></div>
          <p style={{ margin: "0 0 16px", color: "var(--ink-2)" }}>{st.text}</p>
          <div className="tiles num">
            <div className="tile"><div className="v">{angka(t.hr_min)}–{angka(t.hr_max)}</div><div className="k">Terendah – tertinggi</div></div>
            <div className="tile"><div className="v">{angka(t.rmssd)} <small>ms</small></div><div className="k">HRV (RMSSD)</div></div>
          </div>
          <div className="btns">
            <a className="btn" href={`${linkBase}/${t.id}`}>Lihat hasil lengkap</a>
            {t.ada_pdf && <a className="btn soft" href={`/api/pdf/${t.id}`}><Icon name="download" size={18} />PDF</a>}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Perkembangan</h2></div>
        <div className="grid2">
          <TrendChart title="Detak jantung" unit="bpm" band={[60, 100]} color="var(--heart)"
            points={naik.map((s) => ({ t: s.mulai_at, v: s.hr_mean }))}
            hint="Area hijau = rentang normal saat istirahat." />
          <TrendChart title="HRV (RMSSD)" unit="ms" color="var(--brand)"
            points={naik.map((s) => ({ t: s.mulai_at, v: s.rmssd }))}
            hint="Variasi jarak antar detak. Bandingkan dengan hasil Anda sebelumnya." />
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Semua pemeriksaan</h2><span className="muted small">{sesi.length} kali</span></div>
        <div className="list">
          {sesi.map((s) => {
            const d = tglKotak(s.mulai_at);
            return (
              <a key={s.id} className="item" href={`${linkBase}/${s.id}`}>
                <div className="date"><b>{d.hari}</b><span>{d.bulan}</span></div>
                <div className="main num">
                  <b>{angka(s.hr_mean)} bpm</b>
                  <span>{jam(s.mulai_at)} · rekam {durasi(s.durasi_s)} menit</span>
                </div>
                <Chip dx={s.dx_ringkas} />
                <span className="go"><Icon name="chevron" size={18} /></span>
              </a>
            );
          })}
        </div>
      </section>
    </>
  );
}
