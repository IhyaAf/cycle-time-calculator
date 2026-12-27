'use client';

import { useState } from 'react';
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

  const select = (value: number, set: (n: number) => void, options: number[]) => (
    <select value={value} onChange={(e) => set(Number(e.target.value))}>
      {options.map((n) => (
        <option key={n}>{n}</option>
      ))}
    </select>
  );

  return (
    <>
      <header className="topbar">
        <div className="wrap">
          <span className="brand">Cycle Time Calculator</span>
          <a href="#hasil">Lihat Hasil</a>
        </div>
      </header>

      <div className="hero">
        <div className="wrap">
          <h1>Hitung Cycle Time Peledakan</h1>
          <p>Estimasi waktu charging, tie-up, dan final check. Isi data, hasil langsung dihitung.</p>
          <a className="button" href="#input">Mulai Hitung</a>
        </div>
      </div>

      <main className="wrap">
        <section id="input" className="card form">
          <p className="kicker">Data Lapangan</p>
          <h2>Input Data</h2>
          <div className="fields">
            <label>
              Jumlah Lubang
              <input type="number" min="1" inputMode="numeric" value={holes} onChange={(e) => setHoles(e.target.value)} />
            </label>
            <label>
              Kedalaman Lubang
              <select value={deep ? 'deep' : 'shallow'} onChange={(e) => setDeep(e.target.value === 'deep')}>
                <option value="shallow">Kurang dari 8 Meter</option>
                <option value="deep">8 Meter atau Lebih</option>
              </select>
            </label>
            <label>
              Jumlah MMT
              {select(mmt, setMmt, [0, 1, 2, 3, 4])}
            </label>
            <label>
              Jam Mulai Charging
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            </label>
            <label>
              MMT Bantuan
              {select(helperMmt, setHelperMmt, [0, 1, 2, 3, 4])}
            </label>
            <label>
              Jam Mulai Bantuan
              <input type="time" value={helperStart} disabled={helperMmt === 0} onChange={(e) => setHelperStart(e.target.value)} />
            </label>
            <label>
              Jumlah Blaster
              {select(blasters, setBlasters, [1, 2, 3, 4, 5])}
            </label>
          </div>
        </section>

        <section id="hasil" className="results" aria-live="polite">
          <p className="kicker">Estimasi</p>
          <h2>Hasil Perhitungan</h2>
          {result ? (
            <>
              <div className="stages">
                {([['Charging', result.charging], ['Tie-up', result.tieUp], ['Final Check', result.finalCheck]] as const).map(
                  ([name, s], index) => (
                    <article key={name} className="stage">
                      <div className="badge">{index + 1}</div>
                      <h3>{name}</h3>
                      <dl>
                        <dt>Mulai</dt>
                        <dd>{formatClock(s.start)}</dd>
                        <dt>Durasi</dt>
                        <dd>{formatDuration(s.end - s.start)}</dd>
                        <dt>Selesai</dt>
                        <dd>{formatClock(s.end)}</dd>
                      </dl>
                    </article>
                  ),
                )}
              </div>
              <p className="total">
                Jam Selesai <strong>{formatClock(result.finalCheck.end)}</strong>
              </p>
            </>
          ) : (
            <p className="card">Lengkapi jumlah lubang, jam mulai, dan minimal 1 MMT.</p>
          )}
        </section>
      </main>

      <footer>
        <div className="wrap">Cycle Time Calculator — hasil berupa estimasi.</div>
      </footer>
    </>
  );
}
