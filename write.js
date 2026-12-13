(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fields = ['title', 'kind', 'topic', 'date', 'summary', 'body'];
  const storageKey = 'js-writing-desk-v1';
  let demo = false;
  const state = () => ({...Object.fromEntries(fields.map(k => [k, $(k).value])), demo});
  const hasText = d => [d.title, d.topic, d.summary, d.body].some(s => s.trim());
  const today = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  const slugify = title => title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 100)
    .replace(/^-|-$/g, '') || 'untitled-paper';

  // Serialize scalars as JSON strings so punctuation and quotes survive YAML parsing.
  function markdown(d) {
    const lines = fields.filter(k => k !== 'body').map(k => {
      const clean = d[k].trim().replace(/\s+/g, ' ');
      return k + ': ' + JSON.stringify(clean || ({title: 'Untitled paper', date: today(), topic: 'Political science'}[k] || ''));
    });
    if (d.demo) lines.push('demo: true');
    return ['---', ...lines, '---', '', d.body, ''].join('\n');
  }

  // Handle this desk’s front matter and plain text without evaluating arbitrary YAML.
  function parseFile(input) {
    let body = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const meta = {};
    const front = body.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
    if (front) {
      body = body.slice(front[0].length).replace(/^\n/, '').replace(/\n$/, '');
      for (const line of front[1].split('\n')) {
        if (!line.trim() || line.startsWith('#')) continue;
        const pair = line.match(/^(\w+):\s*(.*)$/);
        if (pair?.[1] === 'demo' && /^(true|false)$/.test(pair[2])) {
          meta.demo = pair[2] === 'true';
          continue;
        }
        if (!pair || !fields.includes(pair[1]) || pair[1] === 'body') {
          throw Error('This file has extra metadata. Open a Markdown file exported by the desk, or paste the body text.');
        }
        const value = pair[2].trim();
        if (value.startsWith('"')) meta[pair[1]] = JSON.parse(value);
        else if (value.startsWith("'")) meta[pair[1]] = value.slice(1, -1).replace(/''/g, "'");
        else meta[pair[1]] = value;
      }
    } else if (/^#\s+/.test(body)) {
      meta.title = body.split('\n')[0].slice(2).trim();
      body = body.replace(/^#.*\n*/, '');
    }
    return {...meta, body};
  }

  let unsaved = false;
  let anotherTab = false;
  let pending = null;
  let previewTimer;

  function status(message, warning = false) {
    $('save-state').textContent = message;
    $('save-state').classList.toggle('warning', warning);
  }

  function save() {
    try {
      if (anotherTab) throw Error('Changed in another tab. Export this copy before reloading.');
      const d = state();
      localStorage.setItem(storageKey, JSON.stringify(d));
      unsaved = false;
      status(hasText(d) ? 'Saved in this browser' : 'Local draft · This browser only');
    } catch (e) {
      unsaved = true;
      status(anotherTab ? e.message : 'Local save unavailable. Download a copy before leaving.', true);
    }
  }
  window.addEventListener('storage', e => {
    if (e.key !== storageKey) return;
    anotherTab = true;
    status('Changed in another tab. Export this copy before reloading.', true);
  });
  window.addEventListener('beforeunload', e => {
    if (unsaved && hasText(state())) { e.preventDefault(); e.returnValue = true; }
  });

  function load(d) {
    demo = d.demo === true;
    for (const key of fields) $(key).value = d[key] || '';
    if (!$('kind').value) $('kind').value = 'Paper';
    if (!$('date').value) $('date').value = today();
    $('body').scrollTop = 0;
    refresh(true);
  }
  function replaceDraft(data) {
    if (hasText(state())) {
      pending = data;
      $('replace').showModal();
    } else applyDraft(data);
  }
  function applyDraft(data) {
    load(data);
    save();
    setView('write');
    $('title').focus();
  }
  $('confirm').addEventListener('click', () => {
    $('replace').close();
    applyDraft(pending);
    pending = null;
  });
  $('new').addEventListener('click', () => replaceDraft({}));
  $('open').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', async () => {
    const file = $('file').files[0];
    if (!file) return;
    $('file').value = '';
    try {
      if (file.size > 2 * 1024 * 1024) throw Error('Choose a Markdown file under 2 MB.');
      replaceDraft(parseFile(await file.text()));
    } catch (e) {
      status(e instanceof SyntaxError ? 'Could not read the file’s metadata.' : e.message, true);
    }
  });

  // Render only inert article markup. The chart and model controls come from local code.
  function renderBody(text) {
    const root = $('content');
    if (!window.marked || !window.DOMPurify) {
      root.textContent = text;
      return;
    }
    const source = text.replace(/^\{:\s*\.chart\s*\}[ \t]*$/gm, '\n{: .chart}\n');
    const article = DOMPurify.sanitize(marked.parse(source), {
      RETURN_DOM_FRAGMENT: true,
      ALLOWED_TAGS: ['h1','h2','h3','h4','h5','h6','p','em','strong','del','ol','ul','li','a','br','hr',
        'pre','code','kbd','sup','sub','blockquote','table','thead','tbody','tr','th','td','div','img'],
      ALLOWED_ATTR: ['href','title','alt','src','start','data-figure'],
      ALLOW_DATA_ATTR: false
    });
    for (const tag of article.querySelectorAll('table + p')) {
      if (tag.textContent.trim() !== '{: .chart}') continue;
      tag.previousElementSibling.classList.add('chart');
      tag.remove();
    }
    for (const link of article.querySelectorAll('a')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    root.replaceChildren(article);
    window.renderFigures?.(root);
    window.renderCharts?.(root);
  }

  let previousBody;
  function preview() {
    clearTimeout(previewTimer);
    const d = state();
    $('empty').hidden = hasText(d);
    $('preview').hidden = !hasText(d);
    const when = d.date && new Date(d.date + 'T12:00:00').toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
    $('details').textContent = [d.demo && 'Demo', d.kind, d.topic.trim() || 'Political science', when].filter(Boolean).join('  ·  ');
    $('headline').textContent = d.title.trim() || 'Untitled paper';
    $('deck').textContent = d.summary.trim();
    if (previousBody === d.body) return;
    previousBody = d.body;
    renderBody(d.body);
  }

  function adjustTitle() {
    if (!$('title').offsetWidth) return;
    $('title').style.height = 'auto';
    $('title').style.height = $('title').scrollHeight + 'px';
  }
  function refresh(immediate = false) {
    adjustTitle();
    const words = $('body').value.replace(/<div data-figure="\w+"><\/div>/g, '').match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length || 0;
    $('count').textContent = words.toLocaleString() + (words === 1 ? ' word' : ' words');
    clearTimeout(previewTimer);
    if (immediate) preview();
    else previewTimer = setTimeout(preview, 180);
  }
  $('draft').addEventListener('submit', event => event.preventDefault());
  $('draft').addEventListener('input', () => { save(); refresh(); });
  $('title').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('body').focus(); }
  });
  window.addEventListener('resize', adjustTitle);
  document.fonts?.ready.then(adjustTitle);

  function setView(view) {
    document.body.classList.remove('expanded');
    document.body.dataset.view = view;
    $('expand').textContent = 'Expand';
    $('expand').setAttribute('aria-pressed', 'false');
    document.querySelectorAll('[data-show]').forEach(btn => btn.setAttribute('aria-pressed', String(view === btn.dataset.show)));
    if (view === 'preview') preview();
    else adjustTitle();
  }
  document.querySelectorAll('[data-show]').forEach(btn => btn.addEventListener('click', () => setView(btn.dataset.show)));
  $('expand').addEventListener('click', () => {
    const expanded = document.body.classList.toggle('expanded');
    $('expand').textContent = expanded ? 'Split view' : 'Expand';
    $('expand').setAttribute('aria-pressed', String(expanded));
    if (!expanded) adjustTitle();
  });

  function insert(type) {
    if ($('inserts').open) $('inserts').close();
    const area = $('body');
    const from = area.selectionStart, to = area.selectionEnd;
    const picked = area.value.slice(from, to);
    let text, select;
    if (type === 'chart' || type === 'backlog' || type === 'districts') {
      text = type === 'chart'
        ? '| Group | Responses |\n| --- | ---: |\n| Group A | 24 |\n| Group B | 16 |\n| Group C | 8 |\n{: .chart}'
        : '<div data-figure="' + type + '"></div>';
      const before = area.value.slice(0, to);
      text = (before && !before.endsWith('\n\n') ? '\n\n' : '') + text + '\n\n';
      area.setRangeText(text, to, to, 'end');
    } else {
      select = picked || (type === 'heading' ? 'Section title' : type === 'link' ? 'Source' : 'text');
      if (type === 'link') {
        text = '[' + select + '](https://)';
        select = 'https://';
      } else if (type === 'heading') {
        text = (from && area.value[from - 1] !== '\n' ? '\n\n' : '') + '## ' + select;
      } else {
        const symbol = type === 'bold' ? '**' : '*';
        text = symbol + select + symbol;
      }
      area.setRangeText(text, from, to, 'end');
      const start = from + text.indexOf(select);
      area.setSelectionRange(start, start + select.length);
    }
    area.focus();
    save();
    refresh(true);
  }

  document.querySelectorAll('[data-insert]').forEach(btn => btn.addEventListener('click', () => insert(btn.dataset.insert)));
  document.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', () => btn.closest('dialog').close()));
  $('figure').addEventListener('click', () => $('inserts').showModal());
  $('help').addEventListener('click', () => $('guide').showModal());
  document.addEventListener('keydown', e => {
    if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || document.querySelector('dialog[open]')) return;
    const key = e.key.toLowerCase();
    const operation = {b: 'bold', i: 'italic', k: 'link'}[key];
    if (key === 's') { e.preventDefault(); $('export').click(); }
    else if (operation && e.target === $('body')) { e.preventDefault(); insert(operation); }
  });

  $('export').addEventListener('click', () => {
    const d = state();
    $('slug').value = slugify(d.title);
    $('export-status').textContent = !d.title.trim() || !d.body.trim() || !d.summary.trim()
      ? 'You can save an unfinished draft. Add a title, summary and text before publishing.' : '';
    $('publish').showModal();
  });
  $('download').addEventListener('click', () => {
    if (!$('slug').checkValidity()) {
      $('export-status').textContent = 'Use lowercase letters, numbers and single hyphens between words.';
      $('slug').focus();
      return;
    }
    const blob = new Blob([markdown(state())], {type: 'text/markdown;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = $('slug').value + '.md';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    $('export-status').textContent = 'Download requested. Upload the file only when you’re ready to make it public.';
  });
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(markdown(state()));
      $('export-status').textContent = 'Markdown copied, including the publication details.';
    } catch {
      $('export-status').textContent = 'Clipboard unavailable. Use Download .md instead.';
    }
  });

  try {
    const draft = JSON.parse(localStorage.getItem(storageKey) || '{}');
    load(draft);
    if (!hasText(state())) status('Local draft · This browser only');
  } catch {
    load({});
    status('Could not restore a draft. Download a copy before leaving.', true);
  }
})();
