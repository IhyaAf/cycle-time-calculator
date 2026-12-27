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
    <main>
      <h1>Cycle Time Calculator</h1>
      <p className="hint">Isi kolom biru, hasil langsung dihitung.</p>

      <section className="card">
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
      </section>

      <section className="card results" aria-live="polite">
        {result ? (
          <>
            <table>
              <thead>
                <tr><th>Tahap</th><th>Mulai</th><th>Durasi</th><th>Selesai</th></tr>
              </thead>
              <tbody>
                {([['Charging', result.charging], ['Tie-up', result.tieUp], ['Final check', result.finalCheck]] as const).map(
                  ([name, s]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td>{formatClock(s.start)}</td>
                      <td>{formatDuration(s.end - s.start)}</td>
                      <td>{formatClock(s.end)}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
            <p className="total">
              Jam Selesai <strong>{formatClock(result.finalCheck.end)}</strong>
            </p>
          </>
        ) : (
          <p>Lengkapi jumlah lubang, jam mulai, dan minimal 1 MMT.</p>
        )}
      </section>
    </main>
  );
}
