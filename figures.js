/* Reusable, dependency-free figures for articles and previews. */
(() => {
  'use strict';

  const number = n => n.toLocaleString('en-US');
  const seats = n => n === 1 ? '1 seat' : n + ' seats';
  const icon = path => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
  const reset = icon('M3 3v6h6 M3.5 9A9 9 0 1 1 4 16');
  const save = icon('M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5');
  const chart = icon('M3 4v16h18M7 14l4-5 4 3 6-8');
  const map = icon('M3 3h18v18H3zM3 9h12v12M9 3v6M3 15h12M15 12h6');

  function downloadCSV(filename, rows) {
    // Values are model-generated numbers, fixed headers and party letters only.
    const data = rows.map(r => r.join(',')).join('\r\n') + '\r\n';
    const url = URL.createObjectURL(new Blob([data], {type: 'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function shell(el, label, symbol, body, method, onReset, onExport) {
    el.classList.add('lab-figure');
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', label);
    el.innerHTML = `
      <div class="lf-heading">
        <span>${symbol}${label}</span>
        <button type="button" class="lf-plain lf-reset">${reset}Reset</button>
      </div>
      <div class="lf-body">${body}
        <div class="lf-finding" role="status" aria-atomic="true"></div>
      </div>
      <div class="lf-end">
        <details><summary>How it works</summary><div>${method}</div></details>
        <button type="button" class="lf-plain lf-save" aria-label="Download CSV for ${label.toLowerCase()}">${save}Download CSV</button>
      </div>`;
    el.querySelector('.lf-reset').addEventListener('click', onReset);
    el.querySelector('.lf-save').addEventListener('click', onExport);
    return s => el.querySelector(s);
  }

  // The numbers in each plan mark five contiguous districts with five voters each.
  const plans = {
    Rows:    ['11111', '22222', '33333', '44444', '55555'],
    Columns: ['12345', '12345', '12345', '12345', '12345'],
    Blocks:  ['11222', '11122', '33333', '44455', '44555']
  };
  const electorate = ['AAABB', 'AABAB', 'ABBAA', 'ABABA', 'ABBBB'].join('');
  const planNames = Object.keys(plans);
  const districtAt = (plan, i) => Number(plans[plan][Math.floor(i / 5)][i % 5]);

  function tally(votes, plan) {
    const counts = [0, 0, 0, 0, 0];
    votes.forEach((v, i) => { if (v === 'A') counts[districtAt(plan, i) - 1]++; });
    return {counts, won: counts.filter(n => n >= 3).length};
  }

  function districts(el) {
    let plan = 'Rows', votes = [...electorate];
    const $ = shell(el, 'Hypothetical election', map, `
      <div class="lf-switch" role="group" aria-label="District plan">
        ${planNames.map(p => `<button type="button" data-plan="${p}">${p}</button>`).join('')}
      </div>
      <div class="lf-hint">Switch plans to redraw the boundaries. Select a voter to change their party.</div>
      <div class="lf-map">
        <div class="lf-board" role="group" aria-label="25 voters. Use the arrow keys to move between voters and Space to change a vote.">
          ${Array.from({length: 25}, (_, i) => `<button type="button" tabindex="${i ? -1 : 0}"><span></span></button>`).join('')}
        </div>
        <div class="lf-results">
          <div class="lf-votes"></div>
          <div class="lf-seats"></div>
          <div class="lf-counts"></div>
        </div>
      </div>`, `
      Each cell is one voter. A district elects one representative, so a party needs three of its five votes to win.
      Each plan keeps the voters in place and groups them into five connected districts of equal population.
      The small numbers identify the districts. The CSV lists each voter's current choice and district in all three plans.`,
      () => { plan = 'Rows'; votes = [...electorate]; update(); },
      () => downloadCSV('districts-hypothetical.csv', [
        ['row', 'column', 'party', ...planNames.map(p => 'district_' + p.toLowerCase())],
        ...votes.map((v, i) => [Math.floor(i / 5) + 1, i % 5 + 1, v, ...planNames.map(p => districtAt(p, i))])
      ])
    );

    const cells = [...el.querySelectorAll('.lf-board button')];
    const buttons = [...el.querySelectorAll('.lf-switch button')];
    buttons.forEach(b => b.addEventListener('click', () => {
      plan = b.dataset.plan;
      update();
    }));

    function select(i) {
      cells.forEach((cell, n) => { cell.tabIndex = n === i ? 0 : -1; });
    }
    cells.forEach((cell, i) => {
      cell.addEventListener('click', () => {
        select(i);
        votes[i] = votes[i] === 'A' ? 'B' : 'A';
        update();
      });
      cell.addEventListener('keydown', e => {
        const movement = {
          ArrowLeft: i % 5 ? -1 : 0, ArrowRight: i % 5 === 4 ? 0 : 1,
          ArrowUp: i >= 5 ? -5 : 0, ArrowDown: i < 20 ? 5 : 0,
          Home: -i, End: 24 - i
        }[e.key];
        if (typeof movement !== 'number') return;
        e.preventDefault();
        select(i + movement);
        cells[i + movement].focus();
      });
    });

    function metric(label, a, total, suffix) {
      return `<div class="lf-metric"><b>A ${a}${suffix}</b><span>${label}</span><b>B ${total - a}${suffix}</b></div>
        <div class="lf-bar"><span style="width:${a / total * 100}%"></span></div>`;
    }

    function update() {
      buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.plan === plan));
      const ids = votes.map((_, i) => districtAt(plan, i));
      cells.forEach((cell, i) => {
        const district = ids[i], row = Math.floor(i / 5), col = i % 5;
        cell.dataset.party = votes[i];
        cell.dataset.label = ids.indexOf(district) === i ? district : '';
        cell.firstElementChild.textContent = votes[i];
        cell.setAttribute('aria-label', `Row ${row + 1}, column ${col + 1}, district ${district}, party ${votes[i]}. Change party`);
        cell.className = [
          !row || ids[i - 5] !== district ? 'lf-top' : '',
          row === 4 || ids[i + 5] !== district ? 'lf-bottom' : '',
          !col || ids[i - 1] !== district ? 'lf-left' : '',
          col === 4 || ids[i + 1] !== district ? 'lf-right' : ''
        ].join(' ');
      });

      const a = votes.filter(v => v === 'A').length;
      const results = Object.fromEntries(planNames.map(p => [p, tally(votes, p)]));
      const {counts, won} = results[plan];
      $('.lf-votes').innerHTML = metric('Vote share', a * 4, 100, '%');
      $('.lf-seats').innerHTML = metric('Seats', won, 5, '');
      $('.lf-counts').innerHTML = `
        <div class="lf-key"><span>District</span><span>Winner</span></div>
        ${counts.map((n, i) => `<div class="lf-count">
          <span>${i + 1}</span>
          <span class="lf-marks" aria-hidden="true">${Array.from({length: 5}, (_, k) => `<i data-party="${k < n ? 'A' : 'B'}"></i>`).join('')}</span>
          <b data-party="${n >= 3 ? 'A' : 'B'}">${n >= 3 ? 'A' : 'B'} &nbsp;${Math.max(n, 5 - n)}–${Math.min(n, 5 - n)}</b>
        </div>`).join('')}`;
      $('.lf-finding').textContent = `With ${a} of 25 votes, Party A wins ${seats(results.Rows.won)} under rows, ${seats(results.Columns.won)} under columns and ${seats(results.Blocks.won)} under blocks.`;
    }
    update();
  }

  const weeks = 12;
  const controls = [
    ['start', 'Starting backlog', 1200, 5000, 100],
    ['arrivals', 'New each week', 900, 2000, 50],
    ['capacity', 'Weekly capacity', 800, 2500, 50]
  ];

  function project(start, arrivals, capacity) {
    const rows = [[0, 0, 0, 0, start]];
    for (let w = 1; w <= weeks; w++) {
      const total = rows[w - 1][4] + arrivals;
      const processed = Math.min(total, capacity);
      rows.push([w, arrivals, capacity, processed, total - processed]);
    }
    return rows;
  }

  function describe(rows, start, arrivals, capacity) {
    const net = arrivals - capacity;
    const end = rows[weeks][4];
    const target = Math.ceil(start / weeks) + arrivals;
    if (net > 0) return `The queue grows by ${number(net)} each week, reaching ${number(end)} after ${weeks} weeks. Clearing it in that time would take capacity for ${number(target)} applications per week.`;
    if (!start) return 'All new applications can be processed in the week they arrive. No backlog develops.';
    if (!net) return `The office keeps up with new applications, but ${number(start)} remain pending each week. To clear the backlog in ${weeks} weeks, capacity must reach ${number(target)} per week.`;
    const clear = Math.ceil(start / -net);
    if (!end) return `The backlog clears in week ${clear}. After that, the office can process all ${number(arrivals)} new applications each week.`;
    return `The queue shrinks by ${number(-net)} each week. With ${number(end)} still pending after ${weeks} weeks, it would take until week ${clear} to clear the backlog.`;
  }

  function backlog(el) {
    let rows, ceiling, selected = weeks;
    const $ = shell(el, 'Hypothetical backlog', chart, `
      <div class="lf-readout"><span>Pending applications</span><strong></strong></div>
      <div class="lf-plot">
        <svg viewBox="0 0 580 236" preserveAspectRatio="none" aria-hidden="true"></svg>
        <input class="lf-scrub" type="range" min="0" max="${weeks}" value="${weeks}" aria-label="Inspect a week in the projection">
      </div>
      <div class="lf-hint">Select a week on the chart to inspect the queue.</div>
      <div class="lf-settings">
        ${controls.map(([key, title, value, max, step]) => `<label>
          <span>${title}</span><span class="lf-value" aria-hidden="true"></span>
          <input aria-label="${title}" data-setting="${key}" type="range" min="0" max="${max}" value="${value}" step="${step}">
        </label>`).join('')}
      </div>`, `
      Week 0 shows the initial queue. Each week the office adds new applications, then processes as many as capacity allows.
      Any remaining applications carry over. Unused capacity expires at the end of the week.
      Arrivals and capacity stay constant throughout the projection. The CSV includes all 12 weeks and the starting count.`,
      () => {
        inputs.forEach(input => { input.value = input.defaultValue; });
        selected = weeks;
        scrubber.value = weeks;
        update();
      },
      () => downloadCSV('backlog-hypothetical.csv', [
        ['week', 'new_applications', 'capacity', 'processed', 'pending'], ...rows
      ])
    );

    const inputs = [...el.querySelectorAll('[data-setting]')];
    const scrubber = $('.lf-scrub');
    const plot = $('.lf-plot svg');
    function draw() {
      const width = Math.round(plot.getBoundingClientRect().width) || 580;
      const height = 236, left = 49, right = width - 11, top = 14, bottom = height - 28;
      const x = w => left + (right - left) * w / weeks;
      const y = count => bottom - (bottom - top) * count / ceiling;
      const points = rows.map(r => x(r[0]) + ',' + y(r[4])).join(' ');
      const count = rows[selected][4];
      plot.setAttribute('viewBox', `0 0 ${width} ${height}`);
      plot.innerHTML = `
        ${Array.from({length: 5}, (_, i) => {
          const val = ceiling * i / 4;
          return `<path class="lf-grid-line" d="M${left} ${y(val)}H${right}"/>
            <text x="${left - 8}" y="${y(val) + 4}" text-anchor="end">${number(val)}</text>`;
        }).join('')}
        ${[0, 3, 6, 9, 12].map(i => `<text x="${x(i)}" y="${height - 6}" text-anchor="middle">${i === 0 ? 'Wk 0' : i}</text>`).join('')}
        <polygon points="${left},${bottom} ${points} ${right},${bottom}" fill="currentColor" fill-opacity=".1"/>
        <polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linejoin="round"/>
        ${rows.map(r => `<circle cx="${x(r[0])}" cy="${y(r[4])}" r="2.6" fill="currentColor"/>`).join('')}
        <path d="M${x(selected)} ${top}V${bottom}" stroke="currentColor" stroke-dasharray="3 4" opacity=".7"/>
        <circle cx="${x(selected)}" cy="${y(count)}" r="10" fill="currentColor" fill-opacity=".2"/>
        <circle cx="${x(selected)}" cy="${y(count)}" r="5.5" fill="currentColor" stroke="white" stroke-width="2"/>`;
      $('.lf-readout strong').innerHTML = `<span>Week ${selected}</span>${number(count)}`;
      scrubber.setAttribute('aria-valuetext', `Week ${selected}, ${number(count)} pending applications`);
    }

    function update() {
      const [start, arrivals, capacity] = inputs.map(input => {
        const val = input.valueAsNumber;
        input.previousElementSibling.textContent = number(val);
        input.style.setProperty('--lf-fill', val / Number(input.max) * 100 + '%');
        return val;
      });
      rows = project(start, arrivals, capacity);
      const peak = Math.max(start, rows[weeks][4]);
      const tick = [25, 50, 100, 150, 200, 250, 300, 400, 500, 600, 750, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7500].find(v => v * 4 >= peak);
      ceiling = tick * 4;
      $('.lf-finding').textContent = describe(rows, start, arrivals, capacity);
      draw();
    }
    scrubber.addEventListener('input', () => { selected = scrubber.valueAsNumber; draw(); });
    inputs.forEach(input => input.addEventListener('input', update));
    update();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(plot);
  }

  const ready = new WeakSet();
  window.renderFigures = (root = document) => {
    const selector = '[data-figure="districts"], [data-figure="backlog"]';
    const widgets = [...root.querySelectorAll(selector)];
    if (root.matches?.(selector)) widgets.unshift(root);
    for (const el of widgets) {
      if (ready.has(el)) continue;
      if (el.dataset.figure === 'districts') districts(el);
      else backlog(el);
      ready.add(el);
    }
  };
})();
