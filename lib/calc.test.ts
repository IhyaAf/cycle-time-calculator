import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, formatClock, parseTime, type Input } from './calc.ts';

const base: Input = {
  holes: 180, mmt: 2, start: parseTime('09:30'), deep: false,
  helperMmt: 0, helperStart: parseTime('09:00'), blasters: 2,
};
const ends = (i: Partial<Input>) => {
  const r = calculate({ ...base, ...i })!;
  return [r.charging.end, r.tieUp.end, r.finalCheck.end].map(formatClock);
};

test('matches the spreadsheet sample', () => {
  assert.deepEqual(ends({}), ['11:00', '12:00', '12:36']);
});
test('helper joining mid-charge', () => {
  // 09:30-10:00 two MMT do 60 holes, then 120 holes by four MMT = 30 min
  assert.equal(ends({ helperMmt: 2, helperStart: parseTime('10:00') })[0], '10:30');
});
test('helper arriving after charging finished changes nothing', () => {
  assert.equal(ends({ helperMmt: 2, helperStart: parseTime('13:00') })[0], '11:00');
});
test('helper starting before the main crew', () => {
  // 09:00-09:30 one helper does 30 holes, then 150 holes by three MMT = 50 min
  assert.equal(ends({ helperMmt: 1 })[0], '10:20');
});
test('no MMT gives no result', () => {
  assert.equal(calculate({ ...base, mmt: 0 }), null);
});
