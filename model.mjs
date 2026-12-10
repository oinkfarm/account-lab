// All inputs are invented for this teaching example, in USDT.
// Each mark is cumulative gross realized P&L, current open P&L and cumulative cost.
export const start = 100000;
const fixtures = [
  ['Ladder', '#073eff', 11280, -2660, 1157, 550, 1],
  ['Breakout', '#006962', 3904, -1892, 1013, 1030, 3],
  ['Reversion', '#cc5100', 2100, -5050, 981, 680, 8]
];
export const accounts = fixtures.map(([name, color, gross, open, cost, swing, phase]) => {
  const marks = Array.from({length:31}, (_, day) => {
    const t = day / 30;
    const wave = Math.sin(Math.PI*t) * (Math.sin(day*.7+phase) + .55*Math.cos(day*1.83));
    const shock = Math.max(0, 1 - Math.abs(day - 22) / 5);
    return {
      realized: Math.round(gross*t + swing*wave),
      open: Math.round(open*t*t - shock*swing*4),
      cost: Math.round(cost*t)
    };
  });
  return {name, color, marks};
});

export function summarize(marks, multiplier) {
  if (!Number.isFinite(multiplier) || multiplier < 0 || multiplier > 5) {
    throw new RangeError('Cost multiplier must be between 0 and 5');
  }
  let peak = start;
  let drawdown = 0;
  const equity = marks.map(({realized, open, cost}) => {
    const balance = start + realized + open - cost * multiplier;
    peak = Math.max(peak, balance);
    drawdown = Math.min(drawdown, 100 * (balance - peak) / peak);
    return balance;
  });
  const {realized, open, cost} = marks.at(-1);
  const net = realized + open - cost * multiplier;
  return {
    equity, realized, open, costs: -cost * multiplier, net,
    percent: net / start * 100, drawdown,
    consumed: realized > 0 ? Math.max(0, -open) / realized * 100 : null
  };
}
