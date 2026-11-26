// Small, high-DPI canvas charts. The adjacent HTML carries the same data.
import { CATEGORY_MAP } from './data.js';
import { summary, trend, money } from './calc.js';

export function categorySlices(state) {
  const totals = Object.entries(summary(state).byCategory)
    .filter(([id, amount]) => id !== 'savings' && amount > 0)
    .map(([id, value]) => ({ ...CATEGORY_MAP[id], value }))
    .sort((a, b) => b.value - a.value);
  if (totals.length <= 5) return totals;
  return [...totals.slice(0, 5), { id: 'other', name: 'Other spending', color: '#d9dfd3', value: totals.slice(5).reduce((sum, c) => sum + c.value, 0) }];
}

function context(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(scale, scale);
  return { ctx, width, height };
}

function donut(canvas, state) {
  const setup = context(canvas);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const data = categorySlices(state);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = Math.min(width, height) / 2 - 9;
  ctx.lineWidth = 24;
  if (!total) {
    ctx.beginPath(); ctx.arc(width / 2, height / 2, radius - 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#e7ece5'; ctx.stroke();
    return;
  }
  let angle = -Math.PI / 2;
  for (const item of data) {
    const arc = item.value / total * Math.PI * 2;
    const gap = Math.min(0.035, arc * 0.15);
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, radius - 12, angle + gap / 2, angle + arc - gap / 2);
    ctx.strokeStyle = item.color;
    ctx.stroke();
    angle += arc;
  }
}

function roundedBar(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, height / 2, width / 2);
  ctx.beginPath(); ctx.moveTo(x, y + height); ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y); ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height); ctx.closePath(); ctx.fill();
}

function bars(canvas, state) {
  const setup = context(canvas);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const data = trend(state).months;
  const left = 43, right = 12, top = 27, bottom = 29;
  const plotWidth = width - left - right, plotHeight = height - top - bottom;
  const max = Math.max(5000, Math.ceil(Math.max(...data.map(item => item.total)) / 1000) * 1000);
  ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle'; ctx.lineWidth = 1;
  for (let tick = 0; tick <= 5; tick++) {
    const y = top + plotHeight - plotHeight * tick / 5;
    ctx.strokeStyle = '#edf0eb'; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(width - right, y); ctx.stroke();
    ctx.fillStyle = '#89918b'; ctx.textAlign = 'right';
    ctx.fillText(tick === 0 ? '$0' : `$${(max * tick / 5000).toFixed(1).replace(/\.0$/, '')}k`, left - 10, y);
  }
  const slot = plotWidth / data.length;
  data.forEach((item, i) => {
    const current = i === data.length - 1;
    const barWidth = Math.min(39, slot * 0.52);
    const barHeight = item.total / max * plotHeight;
    const x = left + slot * i + (slot - barWidth) / 2;
    const y = top + plotHeight - barHeight;
    ctx.fillStyle = current ? '#287b68' : '#dce7dc';
    roundedBar(ctx, x, y, barWidth, barHeight, 5);
    ctx.textAlign = 'center'; ctx.fillStyle = current ? '#287b68' : '#89918b';
    ctx.font = `${current ? '600 ' : ''}11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText(item.label, x + barWidth / 2, height - 9);
    if (current) {
      ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const label = money(item.total, false);
      const labelWidth = ctx.measureText(label).width + 16;
      const labelX = Math.min(width - labelWidth - 2, Math.max(left, x + barWidth / 2 - labelWidth / 2));
      ctx.fillStyle = '#edf4ed'; roundedBar(ctx, labelX, Math.max(0, y - 26), labelWidth, 21, 5);
      ctx.fillStyle = '#287b68'; ctx.fillText(label, labelX + labelWidth / 2, Math.max(0, y - 26) + 11);
    }
  });
}

let observer;
export function renderCharts(state) {
  observer?.disconnect();
  const canvases = [...document.querySelectorAll('canvas[data-chart]')];
  const draw = canvas => canvas.dataset.chart === 'donut' ? donut(canvas, state) : bars(canvas, state);
  canvases.forEach(draw);
  if ('ResizeObserver' in window && canvases.length) {
    observer = new ResizeObserver(() => canvases.forEach(draw));
    canvases.forEach(canvas => observer.observe(canvas));
  }
}
