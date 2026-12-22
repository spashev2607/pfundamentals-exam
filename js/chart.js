// Horizontal funnel chart drawn as SVG in a 541x416 coordinate system.
const FunnelChart = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WIDTH = 541;
  const HEIGHT = 416;
  const PLOT = { left: 27, right: 523, top: 18, bottom: 378 };
  const SERIES = [
    { key: 'prospects', height: 1 },
    { key: 'leads', height: 0.857 },
    { key: 'customers', height: 0.73 },
  ];

  const svg = document.getElementById('chart');
  const tooltip = document.getElementById('tooltip');
  const compact = new Intl.NumberFormat('en-US', { notation: 'compact' });

  function add(tag, attributes, parent = svg, text) {
    const element = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attributes)) {
      element.setAttribute(name, value);
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    parent.appendChild(element);
    return element;
  }

  // Tick step of the form 1, 2 or 5 times a power of ten, giving about six intervals.
  function tickStep(max) {
    const raw = max / 6;
    const power = 10 ** Math.floor(Math.log10(raw));
    const error = raw / power;
    const factor = error >= Math.sqrt(50) ? 10 : error >= Math.sqrt(10) ? 5 : error >= Math.sqrt(2) ? 2 : 1;
    return Math.max(1, factor * power);
  }

  const describe = (row, t) => [
    `${t.month}${row.month}`,
    ...SERIES.map(({ key }) => `${t[key]}: ${Calculator.roundUp(row[key]).toLocaleString('en-US')}`),
  ];

  function showTooltip(row, centerX, centerY, t) {
    tooltip.replaceChildren(...describe(row, t).map((line) => {
      const element = document.createElement('div');
      element.textContent = line;
      return element;
    }));
    tooltip.style.left = `${(centerX / WIDTH) * 100}%`;
    tooltip.style.top = `${(centerY / HEIGHT) * 100}%`;
    // Open towards the left when there is no room on the right.
    tooltip.classList.toggle('tooltip--left', centerX > WIDTH * 0.65);
    tooltip.hidden = false;
  }

  function hideTooltip() {
    tooltip.hidden = true;
  }

  function render(rows, t) {
    hideTooltip();

    const max = rows[rows.length - 1].prospects || 100;
    const scale = (value) => PLOT.left + (value / max) * (PLOT.right - PLOT.left);
    const step = (PLOT.bottom - PLOT.top) / (rows.length + 0.143);
    const barHeight = step * 0.908;
    const centerOf = (index) => PLOT.top + step * 0.118 + step * index + barHeight / 2;
    const labelEvery = Math.ceil(rows.length / 18);

    svg.replaceChildren();

    const interval = tickStep(max);
    for (let value = 0; value <= max; value += interval) {
      const x = scale(value);
      add('line', { class: 'chart__grid', x1: x, x2: x, y1: PLOT.top, y2: PLOT.bottom });
      add('line', { class: 'chart__tick', x1: x, x2: x, y1: PLOT.bottom, y2: PLOT.bottom + 6 });
      add('text', { class: 'chart__label chart__label--x', x, y: PLOT.bottom + 15, 'text-anchor': 'middle' }, svg, `${compact.format(value)} ${t.people}`);
    }

    add('text', { class: 'chart__label', transform: 'translate(10 198) rotate(-90)', 'text-anchor': 'middle' }, svg, t.months);

    rows.forEach((row, index) => {
      const center = centerOf(index);
      if (index % labelEvery === 0) {
        add('line', { class: 'chart__grid', x1: PLOT.left, x2: PLOT.right, y1: center, y2: center });
        add('line', { class: 'chart__tick', x1: PLOT.left - 6, x2: PLOT.left, y1: center, y2: center });
        add('text', { class: 'chart__label', x: PLOT.left - 8, y: center + 3.5, 'text-anchor': 'end' }, svg, row.month);
      }
    });

    rows.forEach((row, index) => {
      const center = centerOf(index);
      const tooltipX = (PLOT.left + scale(row.prospects)) / 2;
      const group = add('g', {
        class: 'chart__row',
        tabindex: 0,
        role: 'img',
        'aria-label': describe(row, t).join(', '),
      });

      add('rect', { x: PLOT.left, y: center - step / 2, width: PLOT.right - PLOT.left, height: step, fill: 'transparent' }, group);
      for (const { key, height } of SERIES) {
        add('rect', {
          class: `chart__bar chart__bar--${key}`,
          x: PLOT.left,
          y: center - (barHeight * height) / 2,
          width: scale(row[key]) - PLOT.left,
          height: barHeight * height,
        }, group);
      }

      const show = () => showTooltip(row, tooltipX, center, t);
      group.addEventListener('pointerenter', show);
      group.addEventListener('focus', show);
      group.addEventListener('pointerleave', hideTooltip);
      group.addEventListener('blur', hideTooltip);
    });
  }

  return { render };
})();
