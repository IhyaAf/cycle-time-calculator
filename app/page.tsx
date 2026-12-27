'use client';

import { useState } from 'react';
import logo from './logo-white.png';
import mark from './icon.svg';
import { calculate, formatClock, formatDuration, parseTime } from '../lib/calc';

export default function Page() {
  const [holes, setHoles] = useState('180');
  const [mmt, setMmt] = useState(2);
  const [start, setStart] = useState('09:30');
  const [deep, setDeep] = useState(false);
  const [helperMmt, setHelperMmt] = useState(0);
  const [helperStart, setHelperStart] = useState('09:00');
  const [blasters, setBlasters] = useState(2);

  const result = calculate({
    holes: Number(holes),
    mmt,
    start: parseTime(start),
    deep,
    helperMmt,
    helperStart: parseTime(helperStart),
    blasters,
  });

  const stepper = (label: string, value: number, set: (n: number) => void, min: number, max: number) => (
    <div className="row" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="stepper">
        <button type="button" aria-label={`Kurangi ${label}`} disabled={value <= min} onClick={() => set(value - 1)}>−</button>
        <output>{value}</output>
        <button type="button" aria-label={`Tambah ${label}`} disabled={value >= max} onClick={() => set(value + 1)}>+</button>
      </div>
    </div>
  );

  const stages = result
    ? [
        { name: 'Charging', icon: ICONS.truck, ...result.charging },
        { name: 'Tie-up', icon: ICONS.link, ...result.tieUp },
        { name: 'Final Check', icon: ICONS.check, ...result.finalCheck },
      ]
    : [];

  return (
    <>
      <header className="hero">
        <div className="wrap">
          <nav>
            <span className="brand">
              Cycle Time Calculator
            </span>
            <img className="logo" src={logo.src} alt="Dahana" />
          </nav>
          <div className="intro">
            <div>
              <h1>Hitung Cycle Time Peledakan</h1>
              <p>Estimasi charging, tie-up, dan final check. Isi data, hasil langsung dihitung.</p>
            </div>
            <Blast />
          </div>
        </div>
      </header>

      <div id="cara-pakai" popover="auto" role="dialog" aria-labelledby="cara-judul">
        <div className="modal-head">
          <img src={mark.src} alt="" />
          <div>
            <h2 id="cara-judul">Cara pakai</h2>
            <p>Tiga langkah, hasil langsung muncul.</p>
          </div>
          <button type="button" aria-label="Tutup" popoverTarget="cara-pakai" popoverTargetAction="hide">×</button>
        </div>
        <ol>
          {STEPS.map(([title, text]) => (
            <li key={title}>
              <strong>{title}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ol>
        <button type="button" className="primary" popoverTarget="cara-pakai" popoverTargetAction="hide">Mengerti</button>
      </div>

      <main className="wrap">
        <section>
          <div className="section-head">
            <h2>Input Data</h2>
            <button type="button" className="help" popoverTarget="cara-pakai">Cara pakai</button>
          </div>
          <h3>Lubang ledak</h3>
          <div className="group">
            <label className="row">
              <span>Jumlah Lubang</span>
              <span className="field">
                <input className="holes" type="number" min="1" inputMode="numeric" value={holes} onChange={(e) => setHoles(e.target.value)} />
                <Icon d={ICONS.pencil} />
              </span>
            </label>
            <label className="row">
              <span>Kedalaman</span>
              <select value={deep ? 'deep' : 'shallow'} onChange={(e) => setDeep(e.target.value === 'deep')}>
                <option value="shallow">Kurang dari 8 Meter</option>
                <option value="deep">8 Meter atau Lebih</option>
              </select>
            </label>
          </div>

          <h3>Tim dan waktu</h3>
          <div className="group">
            {stepper('Jumlah MMT', mmt, setMmt, 0, 4)}
            {stepper('MMT Bantuan', helperMmt, setHelperMmt, 0, 4)}
            {helperMmt > 0 && (
              <label className="row">
                <span>Jam Mulai Bantuan</span>
                <input type="time" value={helperStart} onChange={(e) => setHelperStart(e.target.value)} />
              </label>
            )}
            {stepper('Jumlah Blaster', blasters, setBlasters, 1, 5)}
            <label className="row">
              <span>Jam Mulai Charging</span>
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            </label>
          </div>
        </section>

        <section className="results" aria-live="polite">
          <div className="results-head">
            <h2>Hasil Perhitungan</h2>
            <span className="live">Live</span>
          </div>
          <p className="note">Hasil berupa estimasi.</p>
          {result ? (
            <>
              <p className="caption">Jam Selesai</p>
              <p className="end">{formatClock(result.finalCheck.end)}</p>
              <p className="caption">
                Total {formatDuration(result.finalCheck.end - result.charging.start)} sejak {formatClock(result.charging.start)}
              </p>
              <div className="bar" aria-hidden="true">
                {stages.map((s) => (
                  <span key={s.name} style={{ flexGrow: s.end - s.start }} />
                ))}
              </div>
              <ul>
                {stages.map((s) => (
                  <li key={s.name}>
                    <span className="badge"><Icon d={s.icon} /></span>
                    <div>
                      <strong>{s.name}</strong>
                      <small>{formatClock(s.start)} – {formatClock(s.end)}</small>
                    </div>
                    <b>{formatDuration(s.end - s.start)}</b>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="caption">Lengkapi jumlah lubang, jam mulai, dan minimal 1 MMT.</p>
          )}
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>PT. Dahana</span>
        </div>
      </footer>
    </>
  );
}

const STEPS = [
  ['Data lubang', 'Isi jumlah lubang dan pilih kedalaman.'],
  ['Atur tim', 'Tentukan jumlah MMT, MMT bantuan, dan blaster.'],
  ['Jam mulai', 'Isi jam mulai charging, lalu lihat hasilnya.'],
];

const ICONS = {
  pencil: 'M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.500l4 4',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  check: 'M9 4h6v3H9zM9 5.500H6V21h12V5.500h-3M9 14l2 2 4-4',
};

function Icon({ d }: { d: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Decorative bench with blast holes and detonator wire. */
function Blast() {
  const holes = [20, 58, 96, 134, 172];
  return (
    <svg className="blast" viewBox="0 0 240 90" aria-hidden="true">
      <path fill="#2b4068" d="M0 28h188l28 62H0z" />
      {holes.map((x) => (
        <g key={x}>
          <path fill="#101b33" d={`M${x - 3} 28h6v62h-6z`} />
          <path fill="#3b9bd0" d={`M${x - 3} 50h6v30h-6z`} />
        </g>
      ))}
      <path fill="none" stroke="#e84c4c" strokeWidth="1.5" d="M20 28q19-18 38 0q19-18 38 0q19-18 38 0q19-18 38 0q40-22 60 36" />
      <circle cx="232" cy="64" r="5" fill="#e84c4c" />
    </svg>
  );
}
