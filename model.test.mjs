import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accounts, start, summarize } from './model.mjs';

for (const {name, marks} of accounts) {
  test(name + ' matches the start and endpoint under cost stress', () => {
    assert.equal(marks.length, 31);
    for (const factor of [0, 1, 1.25, 2, 5]) {
      const r = summarize(marks, factor);
      assert.equal(r.equity[0], start);
      assert.equal(r.equity.at(-1), start + r.net);
      assert.equal(r.net, r.realized + r.open + r.costs);
      assert.equal(r.percent, r.net / start * 100);
    }
  });
}
test('intraperiod drawdown uses the prior marked peak including open losses', () => {
  const sample = [0, 10000, -1000, 20000].map(open => ({open, realized:0, cost:0}));
  const r = summarize(sample,1);
  assert.equal(r.drawdown,-10);
  assert.equal(r.consumed,null);
});
test('unrealized losses can exceed realized gains', () => {
  assert.ok(summarize(accounts[2].marks,1).consumed > 100);
});
test('invalid stress is rejected', () => {
  for (const value of [NaN,-1,6]) assert.throws(() => summarize(accounts[0].marks, value),RangeError);
});
