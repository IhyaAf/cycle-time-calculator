// Constants taken from the source spreadsheet (seconds per hole).
export const CHARGE_SEC_DEEP = 66; // depth 8 m or more
export const CHARGE_SEC_SHALLOW = 60;
export const TIEUP_SEC = 40;
export const FINALCHECK_SEC = 24;
export const FINALCHECK_PEOPLE = 2;

export type Input = {
  holes: number;
  mmt: number;
  start: number; // seconds after midnight
  deep: boolean;
  helperMmt: number;
  helperStart: number; // seconds after midnight, ignored when helperMmt is 0
  blasters: number;
};

export type Stage = { start: number; end: number };
export type Result = { charging: Stage; tieUp: Stage; finalCheck: Stage };

/**
 * Time at which all holes are charged. Each group works from its own start time.
 * Matches the spreadsheet when the helper arrives while charging is in progress.
 */
function chargingEnd(work: number, groups: { count: number; start: number }[]) {
  const [first, second] = groups
    .filter((g) => g.count > 0)
    .sort((a, b) => a.start - b.start);
  const alone = first.start + work / first.count;
  if (!second || alone <= second.start) return alone;
  return (
    (work + first.count * first.start + second.count * second.start) /
    (first.count + second.count)
  );
}

export function calculate(i: Input): Result | null {
  if (!(i.holes > 0) || !(i.blasters > 0) || i.mmt + i.helperMmt <= 0) return null;
  if (i.mmt > 0 && Number.isNaN(i.start)) return null;
  if (i.helperMmt > 0 && Number.isNaN(i.helperStart)) return null;

  const perHole = i.deep ? CHARGE_SEC_DEEP : CHARGE_SEC_SHALLOW;
  const groups = [
    { count: i.mmt, start: i.start },
    { count: i.helperMmt, start: i.helperStart },
  ];
  const chargeStart = Math.min(...groups.filter((g) => g.count > 0).map((g) => g.start));
  const charged = chargingEnd(i.holes * perHole, groups);
  const tied = charged + (i.holes * TIEUP_SEC) / i.blasters;
  const checked = tied + (i.holes * FINALCHECK_SEC) / FINALCHECK_PEOPLE;

  return {
    charging: { start: chargeStart, end: charged },
    tieUp: { start: charged, end: tied },
    finalCheck: { start: tied, end: checked },
  };
}

export function parseTime(value: string) {
  const [h, m] = value.split(':').map(Number);
  return value ? h * 3600 + m * 60 : NaN;
}

export function formatClock(seconds: number) {
  const total = Math.round(seconds / 60);
  const day = Math.floor(total / 1440);
  const pad = (n: number) => String(n).padStart(2, '0');
  const clock = `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
  return day > 0 ? `${clock} (+${day} hari)` : clock;
}

export function formatDuration(seconds: number) {
  const total = Math.round(seconds / 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} m`;
  return m ? `${h} j ${m} m` : `${h} j`;
}
