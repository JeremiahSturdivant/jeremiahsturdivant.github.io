// An ordinary Markdown table remains readable without JavaScript.
(() => {
  'use strict';

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function parseTable(table) {
    const [header, ...rows] = table.rows;
    if (!header || !rows.length || table.tFoot || table.tHead?.rows.length > 1) return;
    const [category, measure] = [...header.cells].map(c => c.textContent.trim());
    if (!category || !measure) return;
    const data = [];
    let min = 0, max = 0, percents = false, plain = false;
    for (const row of rows) {
      const [label, value] = [...row.cells].map(c => c.textContent.trim());
      if (!label || !value || [...row.cells].some(c => c.colSpan !== 1 || c.rowSpan !== 1)) return;
      // Reject partial numbers, missing data and inconsistent units instead of silently dropping rows.
      const match = value.replace(/^−/, '-').match(/^([+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+))\s*(%?)$/);
      if (!match) return;
      const n = Number(match[1].replace(/,/g, ''));
      if (!Number.isFinite(n)) return;
      if (match[2]) percents = true;
      else if (n !== 0) plain = true;
      min = Math.min(min, n);
      max = Math.max(max, n);
      data.push({label, value, n});
    }
    if ((percents && plain) || !Number.isFinite(max - min)) return;
    const pct = percents || measure.includes('%');
    if (pct && min === 0 && max <= 100) max = 100;
    return {title: measure + ' by ' + category, data, min, max, pct};
  }

  function render(table, model) {
    const {title, data, min, max, pct} = model;
    const span = max - min || 1;
    const position = value => value / span * 100 + '%';
    const box = node('div', 'paper-bars');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', title);
    const head = node('div', 'pb-header');
    const actions = node('div', 'pb-actions');
    const makeButton = label => {
      const button = node('button', '', label);
      button.type = 'button';
      actions.append(button);
      return button;
    };
    const chart = makeButton('Chart');
    const source = makeButton('Table');
    const sort = makeButton('Sort');
    sort.className = 'pb-sort';
    const plot = node('div', 'pb-plot');
    plot.setAttribute('role', 'list');
    plot.setAttribute('aria-label', title);
    plot.style.setProperty('--pb-zero', position(-min));
    const original = node('div', 'pb-original');
    const status = node('div', 'pb-status');
    status.setAttribute('role', 'status');

    for (const item of data) {
      const row = node('div', 'pb-row');
      row.setAttribute('role', 'listitem');
      const track = node('div', 'pb-track');
      track.setAttribute('aria-hidden', 'true');
      const bar = node('div', item.n < 0 ? 'pb-negative' : 'pb-positive');
      bar.style.left = position(Math.min(0, item.n) - min);
      bar.style.width = position(Math.abs(item.n));
      track.append(bar);
      const value = item.value + (pct && !item.value.endsWith('%') ? '%' : '');
      row.append(node('span', 'pb-label', item.label), node('span', 'pb-value', value), track);
      item.row = row;
      plot.append(row);
    }

    // Skip a redundant sort when the original rows are already ranked.
    const ordered = step => data.every(({n}, i) => !i || (n - data[i - 1].n) * step >= 0);
    const directions = [0];
    if (!ordered(-1)) directions.push(-1);
    if (!ordered(1)) directions.push(1);
    const labels = {0: 'Table order', 1: 'Low to high', '-1': 'High to low'};
    let order = 0;
    function labelSort() {
      const next = directions[(order + 1) % directions.length];
      const current = labels[directions[order]];
      sort.textContent = order ? current : 'Sort';
      sort.setAttribute('aria-label', sort.textContent + (next ? '. Sort from ' + labels[next].toLowerCase() : '. Restore table order'));
    }
    sort.addEventListener('click', () => {
      order = (order + 1) % directions.length;
      const arranged = data.slice();
      if (order) arranged.sort((a, b) => directions[order] * (a.n - b.n));
      for (const item of arranged) plot.append(item.row);
      labelSort();
      status.textContent = 'Chart sorted. ' + labels[directions[order]] + '.';
    });
    labelSort();

    function display(showChart) {
      chart.setAttribute('aria-pressed', showChart);
      source.setAttribute('aria-pressed', !showChart);
      plot.hidden = !showChart;
      sort.hidden = !showChart || directions.length === 1;
      original.hidden = showChart;
    }
    chart.addEventListener('click', () => display(true));
    source.addEventListener('click', () => display(false));
    display(true);
    head.append(node('div', 'pb-title', title), actions);
    box.append(head, status, plot, original);
    table.before(box);
    original.append(table);
  }

  window.renderCharts = (root = document) => {
    const tables = [...root.querySelectorAll('table.chart')];
    if (root.matches?.('table.chart')) tables.unshift(root);
    for (const table of tables) {
      if (table.closest('.paper-bars')) continue;
      const model = parseTable(table);
      if (table.nextElementSibling?.classList.contains('pb-warning')) table.nextElementSibling.remove();
      if (model) render(table, model);
      else if (table.closest('.desk')) table.after(node('div', 'pb-warning',
        'Showing the table. Add two column headings, then a label and a number in each row. Use consistent percentage signs.'));
    }
  };
})();
