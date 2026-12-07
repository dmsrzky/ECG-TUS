import { Fragment } from "react";
import EcgPaper from "./EcgPaper";
import { Chip, Icon } from "./ui";
import { angka, artiBpm, durasi, jam, status, tanggalPanjang } from "@/lib/format";

// Pengukuran teknis (kunci dari ekg/measure.py di Raspi)
const UKUR = [
  ["p_dur", "Durasi gelombang P", "ms"],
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

// Teks dari Raspi ditulis HURUF BESAR (gaya struk) -> huruf biasa supaya enak dibaca
const SINGKATAN = new Set(["HRV", "EKG", "ECG", "RMSSD", "SDNN", "QRS", "QT", "QTC", "PR", "AV", "BPM"]);
const biasa = (t) => {
  if (!t) return t;
  const out = t.replace(/\b[A-Z]{3,}\b/g, (w) => (SINGKATAN.has(w) ? w : w.toLowerCase()));
  return out.charAt(0).toUpperCase() + out.slice(1);
};

export default function SesiDetail({ s, back, grafik }) {
  const m = s.pengukuran || {};
  const st = status(s.dx_ringkas);
  const nz = m.noise_uv;
  return (
    <>
      <a className="back" href={back}><Icon name="back" size={16} />Kembali</a>
      <h1>Hasil pemeriksaan</h1>
      <p className="lead">{tanggalPanjang(s.mulai_at)}, pukul {jam(s.mulai_at)} · rekam {durasi(s.durasi_s)} menit</p>

      <div className="grid2">
        <section className="card">
          <div className="bpm">
            <div className="ic"><Icon name="heart" size={28} /></div>
            <div>
              <div className="lbl">Detak jantung rata-rata</div>
              <b className="num">{angka(s.hr_mean)}</b><small>bpm</small>
            </div>
          </div>
          <p className="verdict">{artiBpm(s.hr_mean)}</p>
          <div className="tiles num" style={{ marginTop: 16 }}>
            <div className="tile"><div className="v">{angka(s.hr_min)}–{angka(s.hr_max)}</div><div className="k">Terendah – tertinggi</div></div>
            <div className="tile"><div className="v">{angka(s.rmssd)} <small>ms</small></div><div className="k">HRV (RMSSD)</div></div>
          </div>
        </section>

        <section className="card dx">
          <div className="head"><span className="label">Diagnosis Information</span><Chip dx={s.dx_ringkas} /></div>
          <p className="sum">{st.text}</p>
          {Array.isArray(s.dx_poin) && s.dx_poin.length > 0 && <ul>{s.dx_poin.map((p, i) => <li key={i}>{p}</li>)}</ul>}
          <p className="fine">Penilaian otomatis dari alat riset yang belum divalidasi klinis ({s.dx_ringkas || "–"}). Bukan diagnosis; tetap perlu dikonfirmasi dokter.</p>
        </section>
      </div>

      {grafik && grafik.cells?.length > 0 && (
        <section className="card section">
          <div className="section-head" style={{ marginBottom: 6 }}>
            <h2>Rekaman EKG</h2>
            <span className="muted small">25 mm/detik · 10 mm/mV</span>
          </div>
          <p className="muted small" style={{ margin: "0 0 14px" }}>
            Tiap baris adalah sinyal jantung yang sama dilihat dari sudut (lead) berbeda. Baris paling bawah
            (II) adalah strip ritme 10 detik. Satu kotak besar = 0,2 detik.
          </p>
          <EcgPaper g={grafik} />
          <p className="scroll-hint">Geser ke samping untuk melihat seluruh rekaman →</p>
          {grafik.catatan && <p className="fine">{grafik.catatan}</p>}
        </section>
      )}

      {s.ada_pdf && (
        <section className="card section" style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <h3 style={{ margin: 0 }}>Laporan lengkap (PDF)</h3>
            <p className="muted small" style={{ margin: "4px 0 0" }}>Berisi grafik EKG 12 sadapan dan semua angka. Bawa saat konsultasi ke dokter.</p>
          </div>
          <div className="btns">
            <a className="btn" href={`/api/pdf/${s.id}`}><Icon name="download" size={18} />Unduh PDF</a>
            <a className="btn soft" href={`/api/pdf/${s.id}?lihat=1`} target="_blank" rel="noopener">Buka</a>
          </div>
        </section>
      )}

      {Array.isArray(s.skrining) && s.skrining.length > 0 && (
        <section className="card section plain">
          <h2>Kesimpulan skrining</h2>
          {s.skrining.map((k, i) => (
            <div className="screen-row" key={i}>
              <span>{k.judul}</span>
              <span className="r">{biasa(k.status)}{k.catatan ? <small>{k.catatan}</small> : null}</span>
            </div>
          ))}
          {Array.isArray(s.saran) && s.saran.length > 0 && (
            <>
              <h3 style={{ marginTop: 22 }}>Saran</h3>
              <ul>{s.saran.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </>
          )}
        </section>
      )}

      <details className="more section">
        <summary>Detail teknis untuk dokter</summary>
        <div className="in">
          <dl className="kv num">
            <dt>RR rata-rata</dt><dd>{angka(s.mean_rr, 0, "ms")}</dd>
            <dt>SDNN</dt><dd>{angka(s.sdnn, 0, "ms")}</dd>
            <dt>Jumlah detak</dt><dd>{angka(s.jumlah_detak)}</dd>
            <dt>Detak tak teratur</dt><dd>{angka(s.tak_teratur_pct, 1, "%")}</dd>
            {s.elektroda_lepas_s > 0 && (<><dt>Elektroda lepas</dt><dd>{angka(s.elektroda_lepas_s, 0, "detik")}</dd></>)}
            {UKUR.filter(([k]) => m[k] !== null && m[k] !== undefined).map(([k, lab, unit, n = 0]) => (
              <Fragment key={k}><dt>{lab}</dt><dd>{angka(m[k], n, unit)}</dd></Fragment>
            ))}
            {nz != null && (<><dt>Kualitas sinyal</dt><dd>{nz <= 4 ? "baik" : "kurang"} ({angka(nz, 1, "µV")})</dd></>)}
            <dt>Mode</dt><dd>{s.mode === 10 ? "10 elektroda (12 lead)" : "5 elektroda (7 lead)"}</dd>
            {s.filter && (<><dt>Filter</dt><dd>{s.filter}</dd></>)}
            {s.alat && (<><dt>Alat</dt><dd>{s.alat}</dd></>)}
          </dl>
        </div>
      </details>
    </>
  );
}
