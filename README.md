# Account Lab

[Open the interactive comparison](https://oinkfarm.github.io/account-lab/)

Three fictional accounts start with 100,000 USDT each. Focus on Breakout, then change the cost multiplier from 1.00 to 2.00. The positions and gross realized P&L stay fixed. Look at what happens to the sign of the net return.

## Method

Each replay has an opening mark and 30 daily closing marks. [The generator](model.mjs) constructs deterministic examples to illustrate accounting effects. Strategy names are labels. All quantities and paths are synthetic.

- Realized is cumulative gross closed P&L.
- Open is the mark-to-market value of open P&L on that day.
- Costs are cumulative fees and funding multiplied by the chosen stress factor, displayed as debits.
- Net is realized plus open plus signed costs. Return divides net by starting equity. External flows are zero.
- Drawdown compares each daily marked equity with the highest equity seen to that point, including day zero. Intraday lows are outside this sample.
- Gains consumed compares open losses with gross realized gains. A figure above 100% means open losses exceed all closed gains.

Changing the multiplier recalculates each marked balance and the drawdown path. It holds fills fixed and excludes any behavioural response to higher costs.

## Local use

Run `node --test model.test.mjs` with Node 22, then serve the directory with `python3 -m http.server 8080 --bind 127.0.0.1`. Visit http://127.0.0.1:8080/.

[Michael Celary](https://michael-celary.lemonycustard6.chatgpt.site/) · [Execution Lab](https://oinkfarm.github.io/execution-lab/)
