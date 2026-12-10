import { accounts, summarize } from './model.mjs';

const find = selector => document.querySelector(selector);
const picker = find('#account');
const factor = find('#factor');
const canvas = find('canvas');
const fmt = new Intl.NumberFormat('en-US', {minimumFractionDigits:2, maximumFractionDigits:2, signDisplay:'exceptZero'});
const fields = ['realized','open','costs','net','percent','drawdown'];
let comparisons = [];

function chart() {
  if (!canvas.clientWidth || !comparisons.length) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio,2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale,scale);
  const values = comparisons.flatMap(r => r.equity);
  const step = 2500;
  const low = Math.floor(Math.min(...values)/step)*step;
  const high = Math.ceil(Math.max(...values)/step)*step;
  const left = w < 600 ? 60 : 92;
  const x = day => left + day / 30 * (w-left-22);
  const y = n => 15 + (high-n)/(high-low)*(h-50);
  ctx.font = (w<600 ? '12px' : '15px') + ' Helvetica Neue, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#354058';
  for(let value=low;value<=high;value+=step) {
    ctx.fillText(value.toLocaleString('en-US'),left-9,y(value)+4);
    ctx.strokeStyle = value === 100000 ? '#8795af' : '#ced5df';
    ctx.beginPath();
    ctx.moveTo(left,y(value));
    ctx.lineTo(x(30),y(value));
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  for(let day=0;day<=30;day+=w < 660 ? 10 : 3) ctx.fillText('D'+day,x(day),h-8);
  for(const {color,name,equity} of comparisons) {
    ctx.beginPath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = picker.value === name ? 3.6 : 2;
    equity.forEach((value,day) => ctx.lineTo(x(day),y(value)));
    ctx.stroke();
  }
}

function render() {
  const valid = factor.validity.valid;
  find('#error').textContent = valid ? '' : 'Enter a cost multiplier from 0 to 5 with up to two decimal places.';
  find('#results').hidden = !valid;
  if (!valid) return;
  comparisons = accounts.map(({name,color,marks}) => ({name,color,...summarize(marks, factor.valueAsNumber)}));
  const tbody = find('tbody');
  const legend = find('figcaption');
  tbody.replaceChildren();
  legend.replaceChildren();
  const labels = [...document.querySelectorAll('thead th')];
  for(const account of comparisons) {
    const item = document.createElement('span');
    item.textContent = account.name;
    item.style.setProperty('--color',account.color);
    legend.append(item);
    const row = tbody.insertRow();
    row.classList.toggle('selected',account.name === picker.value);
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = account.name;
    row.append(name);
    fields.forEach((field,i) => {
      const cell = row.insertCell();
      cell.dataset.label = labels[i+1].textContent;
      cell.textContent = fmt.format(account[field]) + (i >= 4 ? '%' : '');
    });
  }
  const chosen = comparisons[picker.selectedIndex];
  find('#detail').textContent = chosen.name + ' returned ' + fmt.format(chosen.percent) +
    '% over 30 days. Open losses consumed ' + chosen.consumed.toFixed(1) +
    '% of gross realized gains. Maximum daily drawdown was ' + Math.abs(chosen.drawdown).toFixed(2) + '%.';
  chart();
}
picker.onchange = render;
factor.oninput = render;
new ResizeObserver(chart).observe(canvas);
render();
