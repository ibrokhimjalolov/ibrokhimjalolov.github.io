(() => {
  'use strict';

  const EMAIL = 'ibrohimbekjalolov2110@gmail.com';
  const RESUME = 'Ibrokhim_Jalolov_Resume.pdf';
  let lc = null; // filled from /data/leetcode.json

  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------------- shell ---------------- */

  const out = $('#shell-out');
  const form = $('#shell-form');
  const input = $('#shell-in');
  const past = [];
  let back = -1;

  const lcSummary = () => {
    if (!lc || !lc.solved) return [['leetcode data not synced yet', 'muted']];
    const s = lc.solved;
    return [
      [`solved ${s.all} · easy ${s.easy} · medium ${s.medium} · hard ${s.hard}`],
      [`synced ${ago(lc.synced_at)}`, 'muted'],
    ];
  };

  const COMMANDS = {
    help: () => [
      ['whoami · ls projects · cat now.md · leetcode · contact · resume · clear', 'muted'],
      ['psst: sudo hire ibrokhim', 'muted'],
    ],
    whoami: () => [
      ['Ibrokhim Jalolov — software engineer, Tashkent'],
      ['LLM infrastructure · production ML · backend systems'],
      ['ICPC Champion of Uzbekistan (2022)', 'amber'],
    ],
    ls: () => [['mcp-gateway/   support-rag/   faceid-sdk/   k8s-10k-rps/   uzbek-nlp/', 'accent']],
    now: () => [['Currently building a unicorn company with DOMO.']],
    leetcode: lcSummary,
    contact: () => [
      [`mail     ${EMAIL}`],
      ['github   ibrokhimjalolov'],
      ['telegram @ibrohimjalolov'],
      ['linkedin ibrokhimjalolov'],
    ],
    resume: () => {
      setTimeout(() => { window.location.href = RESUME; }, 600);
      return [['opening Ibrokhim_Jalolov_Resume.pdf…', 'accent']];
    },
    'sudo hire ibrokhim': () => {
      setTimeout(() => { window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Let’s work together')}`; }, 900);
      return [
        ['[sudo] password for recruiter: ********', 'muted'],
        ['✓ access granted — opening mail draft…', 'accent'],
      ];
    },
  };
  COMMANDS['ls projects'] = COMMANDS.ls;
  COMMANDS['cat now.md'] = COMMANDS.now;

  function exec(raw) {
    const c = raw.trim().replace(/\s+/g, ' ');
    if (c === '') return [];
    if (COMMANDS[c]) return COMMANDS[c]();
    if (c.startsWith('gunicorn')) {
      return [
        ['[INFO] Starting gunicorn', 'muted'],
        ['[INFO] Listening at: https://domo.uz', 'muted'],
        ['[INFO] Booting worker with pid: 2000000', 'accent'],
      ];
    }
    if (c.startsWith('sudo')) return [['nice try. only `sudo hire ibrokhim` is allowed here.', 'amber']];
    return [[`zsh: command not found: ${c} — try 'help'`, 'pink']];
  }

  function print(cmd, lines) {
    const entry = el('div', 'entry');
    const p = el('div');
    p.append(el('span', 'pr', 'guest@ibrokh.im'), document.createTextNode(`:~$ ${cmd}`));
    entry.append(p);
    for (const [t, cls] of lines) entry.append(el('div', `out ${cls || 'light'}`, t));
    out.append(entry);
    while (out.children.length > 12) out.firstElementChild.remove();
    out.scrollTop = out.scrollHeight;
  }

  function run(raw) {
    const c = raw.trim();
    if (c === 'clear') { out.replaceChildren(); return; }
    if (c) { past.unshift(c); past.length = Math.min(past.length, 20); }
    back = -1;
    print(c, exec(c));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && past.length) {
      e.preventDefault();
      back = Math.min(back + 1, past.length - 1);
      input.value = past[back];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      back = Math.max(back - 1, -1);
      input.value = back === -1 ? '' : past[back];
    }
  });
  $('#chips').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-cmd]');
    if (b) run(b.dataset.cmd);
  });

  print('help', exec('help'));

  /* ---------------- command palette ---------------- */

  const backdrop = $('#palette');
  const palIn = $('#pal-in');
  const list = $('#pal-list');
  let lastFocus = null;
  let selected = 0;
  let shown = [];

  const ITEMS = [
    { label: 'About', hint: 'section', href: '#about' },
    { label: 'Career', hint: 'section', href: '#career' },
    { label: 'Awards and ICPC', hint: 'section', href: '#awards' },
    { label: 'LeetCode activity', hint: 'section', href: '#leetcode' },
    { label: 'Stack and open source', hint: 'section', href: '#stack' },
    { label: 'Shell', hint: 'section', href: '#shell' },
    { label: 'Contact', hint: 'section', href: '#contact' },
    { label: 'Run: whoami', hint: 'shell', href: '#shell', cmd: 'whoami' },
    { label: 'Run: sudo hire ibrokhim', hint: 'shell', href: '#shell', cmd: 'sudo hire ibrokhim' },
    { label: 'Download resume', hint: 'PDF', href: RESUME },
    { label: 'Email Ibrokhim', hint: 'email', href: `mailto:${EMAIL}` },
    { label: 'GitHub', hint: 'github.com', href: 'https://github.com/ibrokhimjalolov' },
    { label: 'Telegram', hint: 't.me', href: 'https://t.me/ibrohimjalolov' },
    { label: 'LinkedIn', hint: 'linkedin.com', href: 'https://linkedin.com/in/ibrokhimjalolov' },
  ];

  function renderPalette() {
    const q = palIn.value.trim().toLowerCase();
    shown = ITEMS.filter((x) => !q || x.label.toLowerCase().includes(q));
    selected = Math.min(selected, Math.max(shown.length - 1, 0));
    list.replaceChildren();
    if (!shown.length) {
      list.append(el('li', 'empty', 'Nothing matches. Try “career” or “hire”.'));
      palIn.removeAttribute('aria-activedescendant');
      return;
    }
    shown.forEach((x, i) => {
      const li = el('li');
      li.id = `pal-opt-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === selected));
      const a = el('a');
      a.href = x.href;
      a.tabIndex = -1;
      a.append(el('span', null, x.label), el('span', 'hint', x.hint));
      a.addEventListener('click', (e) => choose(x, e));
      li.append(a);
      list.append(li);
    });
    palIn.setAttribute('aria-activedescendant', `pal-opt-${selected}`);
    const cur = $(`#pal-opt-${selected}`);
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  function choose(x, e) {
    if (x.cmd) {
      if (e) e.preventDefault();
      closePalette(false);
      $('#shell').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      run(x.cmd);
      input.focus({ preventScroll: true });
      return;
    }
    closePalette(false);
    if (!e) window.location.href = x.href;
  }

  function openPalette() {
    lastFocus = document.activeElement;
    backdrop.hidden = false;
    palIn.value = '';
    selected = 0;
    renderPalette();
    palIn.focus();
  }

  function closePalette(restore = true) {
    backdrop.hidden = true;
    if (restore && lastFocus) lastFocus.focus();
  }

  document.querySelectorAll('[data-open-palette]').forEach((b) => b.addEventListener('click', openPalette));
  document.querySelectorAll('[data-close-palette]').forEach((b) => b.addEventListener('click', () => closePalette()));
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closePalette(); });
  palIn.addEventListener('input', () => { selected = 0; renderPalette(); });
  palIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); selected = Math.min(selected + 1, shown.length - 1); renderPalette(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selected = Math.max(selected - 1, 0); renderPalette(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[selected]) choose(shown[selected], null); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      backdrop.hidden ? openPalette() : closePalette();
    } else if (e.key === 'Escape' && !backdrop.hidden) {
      closePalette();
    } else if (e.key === 'Tab' && !backdrop.hidden) {
      // keep focus inside the dialog: input <-> esc button
      const esc = backdrop.querySelector('.esc');
      if (e.shiftKey && document.activeElement === palIn) { e.preventDefault(); esc.focus(); }
      else if (!e.shiftKey && document.activeElement === esc) { e.preventDefault(); palIn.focus(); }
    }
  });

  /* ---------------- leetcode ---------------- */

  function ago(iso) {
    if (!iso) return 'never';
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 90) return 'just now';
    const m = s / 60, h = m / 60, d = h / 24;
    if (m < 60) return `${Math.round(m)} min ago`;
    if (h < 36) return `${Math.round(h)}h ago`;
    return `${Math.round(d)}d ago`;
  }

  function renderHeat(calendar) {
    const heat = $('#lc-heat');
    heat.replaceChildren();
    // 52 weeks x 7 days, oldest first, column = week. Align so the last column ends today.
    const DAY = 86400;
    const today = Math.floor(Date.now() / 1000 / DAY) * DAY;
    const todayDow = new Date(today * 1000).getUTCDay();
    const start = today - (51 * 7 + todayDow) * DAY;
    const counts = {};
    for (const [ts, n] of Object.entries(calendar || {})) {
      counts[Math.floor(Number(ts) / DAY) * DAY] = n;
    }
    const max = Math.max(1, ...Object.values(counts));
    let total = 0;
    for (let i = 0; i < 52 * 7; i++) {
      const t = start + i * DAY;
      const c = t > today ? 0 : (counts[t] || 0);
      total += c;
      const cell = el('span');
      if (c > 0) cell.className = `l${Math.min(4, Math.ceil((c / max) * 4))}`;
      cell.title = `${c} submission${c === 1 ? '' : 's'} · ${new Date(t * 1000).toISOString().slice(0, 10)}`;
      heat.append(cell);
    }
    heat.setAttribute('aria-label', `${total} LeetCode submissions over the last 52 weeks`);
  }

  function renderLeetCode(d) {
    lc = d;
    if (!d || !d.solved) { renderHeat({}); return; }
    $('#lc-all').textContent = d.solved.all;
    $('#lc-easy').textContent = d.solved.easy;
    $('#lc-medium').textContent = d.solved.medium;
    $('#lc-hard').textContent = d.solved.hard;
    const synced = $('#lc-synced');
    synced.textContent = `Synced from leetcode.com ${ago(d.synced_at)}. Updates every hour.`;
    $('#lc-streak').textContent = `Streak ${d.streak ?? '—'} days, ${d.active_days ?? '—'} active days`;
    $('#lc-rating').textContent = `Contest rating ${d.contest_rating != null ? Math.round(d.contest_rating) : '—'}`;
    renderHeat(d.calendar);
    const ul = $('#lc-recent');
    ul.replaceChildren();
    const recent = (d.recent || []).slice(0, 6);
    if (!recent.length) ul.append(el('li', 'empty', 'No accepted submissions recently.'));
    for (const r of recent) {
      const li = el('li');
      const a = el('a');
      a.href = `https://leetcode.com/problems/${encodeURIComponent(r.slug)}/`;
      a.textContent = r.title;
      li.append(a, el('span', 'ago', ago(new Date(r.timestamp * 1000).toISOString())));
      ul.append(li);
    }
  }

  renderHeat({});
  fetch('data/leetcode.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then(renderLeetCode)
    .catch(() => {});
})();
