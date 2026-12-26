const test = require('node:test');
const assert = require('node:assert/strict');
const p = require('./pantry');
const today = '2027-01-01';
const batch = { name: 'Lime', id: 'a', qty: 3, cost: 1000, unit: 'pcs', place: 'Fridge', date: today };
const kitchen = () => p.change(p.empty(), { type: 'save', item: { ...batch } });
const log = (s, qty, kind = 'Used', date = today) =>
  p.change(s, { type: 'log', kind, qty, date, id: 'a', eventId: 'entry' + s.log.length });

test('calendar targets cross December and leap days', () => {
  assert.equal(p.offset(today, -1), '2026-12-31');
  assert.equal(p.offset('2028-02-28', 1), '2028-02-29');
  assert.throws(() => p.day('2027-02-29'));
});
test('distinct batches with identical names sort by target day', () => {
  const s = kitchen();
  s.batches.push({ ...batch, id: 'b', date: '2026-12-31' });
  assert.deepEqual(p.queue(s, today).map(b => [b.id, b.days]), [['b', -1], ['a', 0]]);
  assert.equal(s.batches[0].id, 'a');
});
test('rupees become integer paise', () => {
  assert.equal(p.money('19.99'), 1999);
  assert.equal(p.money(''), 0);
  for (const bad of ['1.001', '1e3', 'x', '-1', 'Infinity']) assert.throws(() => p.money(bad));
});
test('three separate portions reconcile every paisa', () => {
  const s = log(log(log(kitchen(), 1), 1), 1, 'Wasted');
  assert.deepEqual(s.log.map(e => e.cost), [333, 334, 333]);
  assert.deepEqual(p.report(s, today), { used: 667, wasted: 333, entries: 3 });
  assert.equal(s.batches.length, 0);
  assert.throws(() => log(s, 1));
});
test('partial disposal leaves a usable remainder and a clean undo snapshot', () => {
  const s = kitchen();
  const next = log(s, 2, 'Wasted');
  assert.equal(next.batches[0].qty, 1);
  assert.equal(next.batches[0].cost, 333);
  assert.deepEqual(s, kitchen());
});
test('invalid amounts and dispositions cannot alter a batch', () => {
  const s = kitchen();
  for (const q of [0, -1, 1.5, 4, NaN, Infinity, '1']) assert.throws(() => log(s, q));
  assert.throws(() => log(s, 1, 'Other'));
  assert.deepEqual(s, kitchen());
});
test('meal plans reference batches and never deduct quantities', () => {
  const s = kitchen();
  s.batches.push({ ...batch, id: 'b' });
  const planned = p.change(s, { type: 'plan', item: { id: 'm', name: 'Lime rice', date: today, ids: ['a','b'] } });
  assert.deepEqual(planned.batches, s.batches);
  const next = log(planned, 3);
  assert.deepEqual(next.meals[0].ids, ['b']);
  assert.equal(p.change(next, { type: 'remove', id: 'b' }).meals.length, 0);
  assert.equal(p.change(planned, { type: 'unplan', id: 'm' }).batches.length, 2);
});
test('backups reject malformed metadata, amounts and history', () => {
  const state = kitchen();
  for (const bad of [{ ...state, demo: 'false' },
    { ...state, log: [{ ...batch, kind: 'Sold' }] },
    { ...state, batches: [{ ...batch, qty: 0 }] },
    { ...state, batches: [{ ...batch, cost: 120.5 }] },
    { ...state, batches: [{ ...batch, date: '2027-02-30' }] }]) {
    assert.throws(() => p.validate(bad));
  }
  assert.deepEqual(state, kitchen());
});
test('the seven-day window excludes tomorrow and the eighth day', () => {
  const s = log(log(log(kitchen(), 1, 'Used', '2026-12-25'), 1, 'Used', '2026-12-26'), 1, 'Wasted', '2027-01-02');
  assert.deepEqual(p.report(s, today), { used: 334, wasted: 0, entries: 1 });
});
test('backup validation rejects duplicate IDs and missing ingredient references', () => {
  const s = kitchen();
  assert.deepEqual(p.validate(JSON.parse(JSON.stringify(s))), s);
  for (const bad of [null, {}, { ...s, version: 2 }, { ...s, batches: [batch, batch] },
    { ...s, meals: [{ name: 'Soup', date: today, id: 'm', ids: ['missing'] }] },
    { ...s, batches: [{ ...batch, id: '<html>' }] }]) assert.throws(() => p.validate(bad));
});
