import { angka, durasi, hari, nadaDx, tanggal } from "@/lib/format";

// Label pengukuran (kunci dikirim Raspi dari ekg/measure.py)
const UKUR = [
  ["p_dur", "Durasi P", "ms"],
  ["pr", "Interval PR", "ms"],
  ["qrs", "Durasi QRS", "ms"],
  ["qt", "Interval QT", "ms"],
  ["qtc", "QTc (Fridericia)", "ms"],
  ["p_axis", "Aksis P", "°"],
  ["qrs_axis", "Aksis QRS", "°"],
  ["t_axis", "Aksis T", "°"],
  ["rv5", "RV5", "mV", 2],
  ["sv1", "SV1", "mV", 2],
  ["rv5_sv1", "RV5 + SV1", "mV", 2],
  ["rv6", "RV6", "mV", 2],
  ["sv2", "SV2", "mV", 2],
];

export default function SesiDetail({ s, back }) {
  const m = s.pengukuran || {};
  const nz = m.noise_uv;
  const tone = nadaDx(s.dx_ringkas);
  return (
    <div className="stack">
      <div>
        <a href={back}>‹ Kembali ke riwayat</a>
        <h1 style={{ marginTop: 10 }}>Pemeriksaan {hari(s.mulai_at)}, {tanggal(s.mulai_at)}</h1>
        <p className="sub">
          {s.mode === 10 ? "10 elektroda (12 lead)" : "5 elektroda (7 lead)"} · durasi {durasi(s.durasi_s)} menit
          {s.alat ? ` · ${s.alat}` : ""}
        </p>
        {s.ada_pdf && (
          <div className="toolbar">
            <a className="btn" href={`/api/pdf/${s.id}`}>Unduh PDF hasil</a>
            <a className="btn ghost" href={`/api/pdf/${s.id}?lihat=1`} target="_blank" rel="noopener">Buka di browser</a>
          </div>
        )}
      </div>

      <div className="grid2">
        <section className="card">
          <h2>Detak jantung &amp; HRV</h2>
          <dl className="kv num">
            <dt>HR rata-rata</dt><dd>{angka(s.hr_mean, 0, "bpm")}</dd>
            <dt>HR min – maks</dt><dd>{angka(s.hr_min)} – {angka(s.hr_max, 0, "bpm")}</dd>
            <dt>RR rata-rata</dt><dd>{angka(s.mean_rr, 0, "ms")}</dd>
            <dt>HRV (RMSSD)</dt><dd>{angka(s.rmssd, 0, "ms")}</dd>
            <dt>SDNN</dt><dd>{angka(s.sdnn, 0, "ms")}</dd>
            <dt>Jumlah detak</dt><dd>{angka(s.jumlah_detak)}</dd>
            <dt>Detak tak teratur</dt><dd>{angka(s.tak_teratur_pct, 1, "%")}</dd>
            {s.elektroda_lepas_s > 0 && (<><dt>Elektroda lepas</dt><dd>{angka(s.elektroda_lepas_s, 0, "detik")}</dd></>)}
          </dl>
        </section>

        <section className={`card dx ${tone}`}>
          <div className="label">Diagnosis Information</div>
          <h3>{s.dx_ringkas || "–"}</h3>
          {Array.isArray(s.dx_poin) && s.dx_poin.length > 0 && (
            <ul>{s.dx_poin.map((p, i) => <li key={i}>{p}</li>)}</ul>
          )}
          <p className="note">
            Interpretasi otomatis alat riset, belum divalidasi klinis. Bukan diagnosis; wajib dikonfirmasi dokter.
          </p>
        </section>
      </div>

      <section className="card">
        <h2>Pengukuran otomatis</h2>
        <div className="scroll">
          <table className="t num ukur">
            <tbody>
              {UKUR.filter(([k]) => m[k] !== null && m[k] !== undefined).map(([k, lab, unit, n = 0]) => (
                <tr key={k}><td>{lab}</td><td><b>{angka(m[k], n, unit)}</b></td></tr>
              ))}
              {nz !== null && nz !== undefined && (
                <tr><td>Kualitas sinyal</td><td><b>{nz <= 4 ? "baik" : "kurang"}</b> ({angka(nz, 1, "µV")})</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {Object.keys(m).length === 0 && <p className="empty">Pengukuran tidak tersedia untuk pemeriksaan ini.</p>}
      </section>

      {Array.isArray(s.skrining) && s.skrining.length > 0 && (
        <section className="card">
          <h2>Kesimpulan skrining</h2>
          <table className="t">
            <tbody>
              {s.skrining.map((k, i) => (
                <tr key={i}>
                  <td style={{ width: "34%" }}>{k.judul}</td>
                  <td><b>{k.status}</b>{k.catatan ? <div className="note" style={{ marginTop: 2 }}>{k.catatan}</div> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {Array.isArray(s.saran) && s.saran.length > 0 && (
            <>
              <h2 style={{ marginTop: 18 }}>Saran</h2>
              <ul>{s.saran.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </>
          )}
        </section>
      )}
      {s.filter && <p className="note">Filter sinyal: {s.filter}</p>}
    </div>
  );
}
