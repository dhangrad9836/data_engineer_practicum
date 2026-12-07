/* DE 501 — course app engine
   No dependencies, no build step. Content lives in assets/content/*.txt. */

(function () {
  'use strict';

  var C = window.COURSE;
  var QUIZZES = window.QUIZZES || {};
  var EXTRAS = window.EXTRAS || { glossary: [], resources: [] };
  var KEY = 'de501.progress.v1';

  /* ---------------- state ---------------- */

  var data = { lessons: {}, quizzes: {}, tasks: {}, last: null };
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      data.lessons = parsed.lessons || {};
      data.quizzes = parsed.quizzes || {};
      data.tasks = parsed.tasks || {};
      data.last = parsed.last || null;
    }
  } catch (e) { /* private mode — progress just won't persist */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  var bodies = {};       /* moduleId -> { lessonId: markdown } */
  var bodyErrors = {};   /* moduleId -> true */
  var renderToken = 0;

  var flat = [];
  C.modules.forEach(function (m) {
    m.lessons.forEach(function (l) {
      flat.push({ moduleId: m.id, moduleTitle: m.title, id: l.id, title: l.title, minutes: l.minutes, kind: l.kind || 'lesson' });
    });
  });

  var TOTAL = flat.length;
  var TOTAL_MIN = flat.reduce(function (a, l) { return a + (l.minutes || 0); }, 0);

  /* ---------------- helpers ---------------- */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function moduleById(id) {
    for (var i = 0; i < C.modules.length; i++) if (C.modules[i].id === id) return C.modules[i];
    return null;
  }

  function lessonById(mod, id) {
    for (var i = 0; i < mod.lessons.length; i++) if (mod.lessons[i].id === id) return mod.lessons[i];
    return null;
  }

  function doneCount() {
    return flat.filter(function (l) { return data.lessons[l.id]; }).length;
  }

  function modProgress(m) {
    var done = 0;
    m.lessons.forEach(function (l) { if (data.lessons[l.id]) done++; });
    return { done: done, total: m.lessons.length, pct: m.lessons.length ? Math.round(done / m.lessons.length * 100) : 0 };
  }

  function pct(n, d) { return d ? Math.round(n / d * 100) : 0; }

  function fmtHours(min) {
    var h = Math.round(min / 60);
    return h + ' hrs';
  }

  function fmtDate() { return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

  function nextIncomplete() {
    for (var i = 0; i < flat.length; i++) if (!data.lessons[flat[i].id]) return flat[i];
    return flat[0];
  }

  function lessonHref(moduleId, lessonId) { return '#/module/' + moduleId + '/lesson/' + lessonId; }

  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 1700);
  }

  /* ---------------- markdown ---------------- */

  function inline(s) {
    var codes = [];
    s = s.replace(/`([^`]+)`/g, function (m, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = esc(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, text, href) {
      var ext = /^https?:/i.test(href);
      return '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + text + '</a>';
    });
    s = s.replace(/\u0000(\d+)\u0000/g, function (m, i) { return '<code>' + esc(codes[+i]) + '</code>'; });
    return s;
  }

  function splitRow(line) {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); });
  }

  function codeBlock(code, lang, title) {
    var label = title || (lang ? lang : '');
    return '<div class="code"><div class="code-head"><span class="code-lang">' + esc(label) +
      '</span><button class="copy" type="button" data-copy>Copy</button></div><pre><code>' + esc(code) + '</code></pre></div>';
  }

  function md(src, ctx) {
    var lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    var i = 0;
    var taskIdx = 0;

    while (i < lines.length) {
      var line = lines[i];

      if (!line.trim()) { i++; continue; }

      var fence = line.match(/^(~~~|```)([^\s`~]*)\s*(.*)$/);
      if (fence) {
        var mark = fence[1], info = fence[2] || '', meta = fence[3] || '';
        i++;
        var buf = [];
        while (i < lines.length && lines[i].indexOf(mark) !== 0) { buf.push(lines[i]); i++; }
        i++;
        var t = meta.match(/title="([^"]+)"/);
        out.push(codeBlock(buf.join('\n'), info, t ? t[1] : ''));
        continue;
      }

      var h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) {
        /* lesson titles are the page h1, so content headings start at h2 */
        var headingMap = { 1: 2, 2: 2, 3: 3, 4: 4 };
        var lvl = headingMap[h[1].length] || 2;
        out.push('<h' + lvl + '>' + inline(h[2]) + '</h' + lvl + '>');
        i++;
        continue;
      }

      if (/^(---|\*\*\*)\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

      if (/^\|/.test(line) && i + 1 < lines.length && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
        var head = splitRow(line);
        i += 2;
        var rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
        var th = head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('');
        var tb = rows.map(function (r) {
          return '<tr>' + head.map(function (_, ci) { return '<td>' + inline(r[ci] || '') + '</td>'; }).join('') + '</tr>';
        }).join('');
        out.push('<table><thead><tr>' + th + '</tr></thead><tbody>' + tb + '</tbody></table>');
        continue;
      }

      if (/^>\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
        var callout = null;
        var cm = q.length ? q[0].match(/^\[!(note|tip|warn|lab|quiz|key|read)\]\s*(.*)$/i) : null;
        if (cm) { callout = { kind: cm[1].toLowerCase(), title: cm[2] }; q.shift(); }
        var inner = md(q.join('\n'), ctx);
        if (callout) {
          out.push('<div class="callout c-' + callout.kind + '">' +
            (callout.title ? '<p class="c-title">' + inline(callout.title) + '</p>' : '') + inner + '</div>');
        } else {
          out.push('<blockquote>' + inner + '</blockquote>');
        }
        continue;
      }

      if (/^\s*[-*]\s+\[[ xX]\]\s+/.test(line)) {
        var tasks = [];
        while (i < lines.length && /^\s*[-*]\s+\[[ xX]\]\s+/.test(lines[i])) {
          var text = lines[i].replace(/^\s*[-*]\s+\[[ xX]\]\s+/, '');
          var key = ctx && ctx.lessonId ? ctx.lessonId + ':' + taskIdx : 'task:' + taskIdx;
          var checked = ctx && ctx.lessonId ? !!data.tasks[key] : false;
          tasks.push('<label class="task"><input type="checkbox" data-task="' + key + '"' + (checked ? ' checked' : '') +
            '><span>' + inline(text) + '</span></label>');
          taskIdx++; i++;
        }
        out.push('<div class="tasks">' + tasks.join('') + '</div>');
        continue;
      }

      if (/^\s*[-*]\s+/.test(line)) {
        var li = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          li.push('<li>' + inline(lines[i].replace(/^\s*[-*]\s+/, '')) + '</li>'); i++;
        }
        out.push('<ul>' + li.join('') + '</ul>');
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        var oli = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          oli.push('<li>' + inline(lines[i].replace(/^\s*\d+\.\s+/, '')) + '</li>'); i++;
        }
        out.push('<ol>' + oli.join('') + '</ol>');
        continue;
      }

      var para = [];
      while (i < lines.length && lines[i].trim() &&
        !/^(#{1,4}\s|>|\||~~~|```|---|\s*[-*]\s|\s*\d+\.\s)/.test(lines[i])) {
        para.push(lines[i]); i++;
      }
      if (!para.length) { para.push(lines[i]); i++; }
      out.push('<p>' + inline(para.join(' ')) + '</p>');
    }

    return out.join('\n');
  }

  /* ---------------- content loading ---------------- */

  function parseContent(text) {
    var map = {};
    var parts = String(text).replace(/\r\n?/g, '\n').split(/^=== /m);
    parts.forEach(function (part) {
      if (!part.trim()) return;
      var nl = part.indexOf('\n');
      var head = (nl === -1 ? part : part.slice(0, nl)).trim();
      var body = nl === -1 ? '' : part.slice(nl + 1);
      var id = head.split('|')[0].trim();
      if (id) map[id] = body.replace(/^\n+/, '').trim();
    });
    return map;
  }

  function getBodies(mod) {
    if (bodies[mod.id]) return Promise.resolve(bodies[mod.id]);
    return fetch('assets/content/' + mod.id + '.txt', { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function (t) {
        bodies[mod.id] = parseContent(t);
        return bodies[mod.id];
      })
      .catch(function (e) {
        bodyErrors[mod.id] = String(e.message || e);
        bodies[mod.id] = {};
        return {};
      });
  }

  /* ---------------- chrome ---------------- */

  function buildChrome() {
    var mods = C.modules.map(function (m) {
      var p = modProgress(m);
      var cls = 'nav-mod' + (p.done === p.total ? ' is-done' : '');
      return '<a class="' + cls + '" href="#/module/' + m.id + '" data-mod="' + m.id + '">' +
        '<span class="nav-chip">' + esc(m.chip) + '</span>' +
        '<span class="nav-mod-body"><span class="nav-mod-title">' + esc(m.title) + '</span>' +
        '<span class="nav-mod-meta">' + p.done + ' / ' + p.total + ' lessons</span></span></a>';
    }).join('');

    document.getElementById('app').innerHTML =
      '<aside class="sidebar" id="sidebar">' +
        '<a class="brand" href="#/"><span class="brand-code">' + esc(C.meta.code) + ' · Self-paced</span>' +
          '<span class="brand-title">' + esc(C.meta.title) + '</span>' +
          '<span class="brand-sub">' + esc(C.meta.subtitle) + '</span></a>' +
        '<nav class="side-nav">' +
          '<a href="#/" data-nav="home">Course home</a>' +
          '<a href="#/syllabus" data-nav="syllabus">Syllabus &amp; grading</a>' +
          '<a href="#/glossary" data-nav="glossary">Glossary &amp; resources</a>' +
        '</nav>' +
        '<p class="side-label">Modules</p>' +
        '<nav class="nav-mods">' + mods + '</nav>' +
        '<div class="side-foot">' +
          '<div style="display:flex;justify-content:space-between;font-size:.74rem;color:#6d7383">' +
            '<span>Overall progress</span><span id="foot-pct">0%</span></div>' +
          '<div class="bar"><i id="foot-bar" style="width:0%"></i></div>' +
          '<p id="foot-count">0 of ' + TOTAL + ' lessons complete</p>' +
        '</div>' +
      '</aside>' +
      '<div class="main">' +
        '<div class="topbar" id="topbar"></div>' +
        '<div class="view" id="view"></div>' +
      '</div>' +
      '<div class="scrim" id="scrim"></div>' +
      '<div class="toast" id="toast"></div>';

    syncProgress();
  }

  function syncProgress() {
    var done = doneCount(), p = pct(done, TOTAL);
    var bar = document.getElementById('foot-bar');
    var pc = document.getElementById('foot-pct');
    var ct = document.getElementById('foot-count');
    if (bar) bar.style.width = p + '%';
    if (pc) pc.textContent = p + '%';
    if (ct) ct.textContent = done + ' of ' + TOTAL + ' lessons complete';
    document.querySelectorAll('.nav-mod').forEach(function (a) {
      var m = moduleById(a.getAttribute('data-mod'));
      if (!m) return;
      var pr = modProgress(m);
      a.classList.toggle('is-done', pr.done === pr.total);
      var meta = a.querySelector('.nav-mod-meta');
      if (meta) meta.textContent = pr.done + ' / ' + pr.total + ' lessons';
    });
    var top = document.getElementById('topbar-bar');
    if (top) top.style.width = p + '%';
    var topTxt = document.getElementById('topbar-pct');
    if (topTxt) topTxt.textContent = done + '/' + TOTAL;
  }

  function topbar(crumbs) {
    var el = document.getElementById('topbar');
    if (!el) return;
    var crumbHTML = crumbs.map(function (c, i) {
      var bit = c.href ? '<a href="' + c.href + '">' + esc(c.label) + '</a>' : '<strong>' + esc(c.label) + '</strong>';
      return (i ? '<span class="sep">/</span>' : '') + bit;
    }).join('');
    el.innerHTML = '<button class="menu-btn" type="button" data-menu aria-label="Toggle module navigation">☰ Modules</button>' +
      '<div class="crumbs">' + crumbHTML + '</div>' +
      '<div class="progress-pill"><span>Progress</span>' +
        '<div class="bar"><i id="topbar-bar" style="width:0%"></i></div>' +
        '<span id="topbar-pct">0/' + TOTAL + '</span></div>';
    syncProgress();
  }

  function setActiveNav(kind, moduleId) {
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-nav') === kind);
    });
    document.querySelectorAll('.nav-mod').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-mod') === moduleId);
    });
  }

  function setView(html) {
    var v = document.getElementById('view');
    if (v) v.innerHTML = html;
    document.body.classList.remove('nav-open');
  }

  function scrollTop() { window.scrollTo(0, 0); }

  function foot() {
    return '<footer class="site-foot"><span>' + esc(C.meta.code) + ' · ' + esc(C.meta.title) + '</span>' +
      '<span>Built for self-study. Progress is stored in this browser only.</span></footer>';
  }

  /* ---------------- views ---------------- */

  function viewHome() {
    document.title = C.meta.code + ' · ' + C.meta.title;
    topbar([{ label: 'Course home' }]);
    setActiveNav('home', null);

    var next = nextIncomplete();
    var started = doneCount() > 0;
    var p = pct(doneCount(), TOTAL);

    var outcomes = C.meta.outcomes.map(function (o, i) {
      return '<div class="card"><span class="tag">Outcome ' + (i + 1) + '</span><h3>' + esc(o.title) + '</h3><p>' + esc(o.body) + '</p></div>';
    }).join('');

    var tools = C.meta.tools.map(function (t) {
      return '<div class="card"><h3>' + esc(t.name) + '</h3><p>' + esc(t.why) + '</p></div>';
    }).join('');

    var assessment = C.meta.assessment.map(function (a) {
      return '<tr><td>' + esc(a.name) + '</td><td><strong>' + a.weight + '%</strong></td><td>' + esc(a.note) + '</td></tr>';
    }).join('');

    var roadmap = C.modules.map(function (m) {
      var pr = modProgress(m);
      return '<a class="mod-card' + (pr.done === pr.total ? ' is-done' : '') + '" href="#/module/' + m.id + '">' +
        '<div class="top"><span class="wk">' + esc(m.chip) + '</span></div>' +
        '<h3>' + esc(m.title) + '</h3><p>' + esc(m.blurb) + '</p>' +
        '<div class="bar"><i style="width:' + pr.pct + '%"></i></div></a>';
    }).join('');

    setView(
      '<div class="wrap">' +
        '<section class="hero">' +
          '<p class="kicker">' + esc(C.meta.code) + ' · Data engineering practicum</p>' +
          '<h1>' + esc(C.meta.title) + '</h1>' +
          '<p class="lede">' + esc(C.meta.tagline) + '</p>' +
          '<div class="meta-row">' +
            '<span class="pill accent">12 weeks · ' + TOTAL + ' lessons</span>' +
            '<span class="pill">' + fmtHours(TOTAL_MIN) + ' of reading + labs</span>' +
            '<span class="pill">6–8 hrs/week</span>' +
            '<span class="pill solid">1 capstone project</span>' +
          '</div>' +
          '<div class="cta-row">' +
            '<a class="btn btn-primary" href="' + lessonHref(next.moduleId, next.id) + '">' +
              (started ? 'Continue → ' + esc(next.title) : 'Start Module 0 →') + '</a>' +
            '<a class="btn" href="#/syllabus">Read the syllabus</a>' +
            (started ? '<span class="pill" style="align-self:center">' + p + '% complete · ' + doneCount() + '/' + TOTAL + '</span>' : '') +
          '</div>' +
        '</section>' +

        '<section>' +
          '<div class="sec-head"><span class="n">01</span><h2>What you are building</h2><span class="rule"></span></div>' +
          '<p>Everything in this course points at one artefact: <strong>IODP</strong>, the Imaging Operations Data Platform. It is a real-shaped pipeline for an MRI department — the kind of system a hospital analytics team actually runs. You will not touch patient images; you will model <em>operations</em> data: exams, scanner rooms, protocols, staffing, no-shows, turnaround times.</p>' +
          '<div style="margin-top:18px">' +
            '<p class="orchestrator">AIRFLOW · daily at 05:00</p>' +
            '<div class="pipeline">' +
              '<div class="pipe-node"><b>Sources</b><span>RIS exam export, scanner telemetry, staffing roster</span></div>' +
              '<span class="pipe-arrow">→</span>' +
              '<div class="pipe-node"><b>Raw / bronze</b><span>Immutable landed files, checksummed</span></div>' +
              '<span class="pipe-arrow">→</span>' +
              '<div class="pipe-node"><b>Staging / silver</b><span>Typed, deduped, tested with dbt</span></div>' +
              '<span class="pipe-arrow">→</span>' +
              '<div class="pipe-node hl"><b>Marts / gold</b><span>Star schema: facts + dimensions</span></div>' +
              '<span class="pipe-arrow">→</span>' +
              '<div class="pipe-node"><b>Dashboard</b><span>Throughput, utilisation, no-show rate</span></div>' +
            '</div>' +
          '</div>' +
          '<p class="dim" style="font-size:.85rem;margin-top:14px">You build every box, plus the tests, docs, orchestration and CI around them.</p>' +
        '</section>' +

        '<section>' +
          '<div class="sec-head"><span class="n">02</span><h2>Learning outcomes</h2><span class="rule"></span></div>' +
          '<div class="grid grid-2">' + outcomes + '</div>' +
        '</section>' +

        '<section>' +
          '<div class="sec-head"><span class="n">03</span><h2>Toolchain</h2><span class="rule"></span></div>' +
          '<p class="dim" style="font-size:.9rem">One tool per job. Every one of these appears on data engineer job descriptions, and all of them run on your laptop for free.</p>' +
          '<div class="grid grid-3" style="margin-top:14px">' + tools + '</div>' +
        '</section>' +

        '<section>' +
          '<div class="sec-head"><span class="n">04</span><h2>How you are assessed</h2><span class="rule"></span></div>' +
          '<div class="card" style="padding:6px 20px 14px">' +
            '<table style="width:100%;border-collapse:collapse;font-size:.9rem">' +
              '<thead><tr><th style="text-align:left;padding:12px 0;font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:#6d7383;border-bottom:2px solid #e3ddd0">Component</th>' +
              '<th style="text-align:left;padding:12px 0;font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:#6d7383;border-bottom:2px solid #e3ddd0">Weight</th>' +
              '<th style="text-align:left;padding:12px 0;font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:#6d7383;border-bottom:2px solid #e3ddd0">What counts</th></tr></thead>' +
              '<tbody>' + assessment + '</tbody>' +
            '</table>' +
          '</div>' +
          '<p class="dim" style="font-size:.85rem;margin-top:12px">Nobody grades you. The rubric exists so you can grade yourself honestly, and so you can say "I built this" in an interview with specifics instead of adjectives.</p>' +
        '</section>' +

        '<section>' +
          '<div class="sec-head"><span class="n">05</span><h2>The 15 modules</h2><span class="rule"></span></div>' +
          '<div class="roadmap">' + roadmap + '</div>' +
        '</section>' +
        foot() +
      '</div>'
    );
    scrollTop();
  }

  function viewSyllabus() {
    document.title = 'Syllabus · ' + C.meta.code;
    topbar([{ label: 'Syllabus' }]);
    setActiveNav('syllabus', null);

    var weeks = C.modules.map(function (m) {
      var pr = modProgress(m);
      var lessons = m.lessons.map(function (l) {
        return '<li class="' + (data.lessons[l.id] ? 'done' : '') + '"><a href="' + lessonHref(m.id, l.id) + '">' +
          esc(l.title) + '</a> <span class="min">' + l.minutes + 'm</span></li>';
      }).join('');
      return '<div class="syl-week">' +
        '<div class="wk-col">' + esc(m.chip) + '</div>' +
        '<div><h3><a href="#/module/' + m.id + '">' + esc(m.title) + '</a></h3>' +
        '<p class="desc">' + esc(m.blurb) + '</p>' +
        '<ul class="syl-lessons">' + lessons + '</ul>' +
        '<p class="dim" style="font-size:.78rem;margin:8px 0 0">' + pr.done + '/' + pr.total + ' complete · ' +
          m.lessons.reduce(function (a, l) { return a + l.minutes; }, 0) + ' min</p></div>' +
        '</div>';
    }).join('');

    var prereq = C.meta.prereqs.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');

    setView(
      '<div class="wrap">' +
        '<p class="kicker">Course document</p>' +
        '<h1>Syllabus</h1>' +
        '<p class="lede">' + esc(C.meta.description) + '</p>' +
        '<div class="meta-row">' +
          '<span class="pill">' + esc(C.meta.level) + '</span>' +
          '<span class="pill">' + TOTAL + ' lessons</span>' +
          '<span class="pill">' + fmtHours(TOTAL_MIN) + '</span>' +
        '</div>' +

        '<h2>Prerequisites</h2><ul>' + prereq + '</ul>' +

        '<h2>Course-level outcomes</h2><ol>' +
          C.meta.outcomes.map(function (o) { return '<li><strong>' + esc(o.title) + '</strong> — ' + esc(o.body) + '</li>'; }).join('') +
        '</ol>' +

        '<h2>Weekly rhythm</h2>' +
        '<div class="card"><p>Each week follows the same shape, so you can plan around it:</p><ul>' +
          '<li><strong>Mon–Tue (1–2 hrs):</strong> read the concept lessons. Take notes in your own repo, not in your head.</li>' +
          '<li><strong>Wed–Thu (2–3 hrs):</strong> do the lab. Labs are where the learning happens; reading alone will not make this stick.</li>' +
          '<li><strong>Fri (1 hr):</strong> take the module check, then write 5 lines in a build log: what worked, what broke, what you would do differently.</li>' +
          '<li><strong>Weekend (2–3 hrs):</strong> catch up or push the capstone one milestone forward.</li>' +
        '</ul></div>' +

        '<h2>Schedule</h2>' +
        '<div style="border-top:1px solid #e3ddd0">' + weeks + '</div>' +

        '<h2>Assessment detail</h2>' +
        '<table><thead><tr><th>Component</th><th>Weight</th><th>How it is judged</th></tr></thead><tbody>' +
          C.meta.assessment.map(function (a) {
            return '<tr><td>' + esc(a.name) + '</td><td>' + a.weight + '%</td><td>' + esc(a.note) + '</td></tr>';
          }).join('') +
        '</tbody></table>' +

        '<h2>Academic honesty, for a course with no professor</h2>' +
        '<p>The rule is simple and it is the same rule that governs your future job: <strong>you may read anything, but you must be able to explain and rebuild anything you ship.</strong> Copying a Stack Overflow snippet is normal engineering. Shipping a dbt model you cannot explain is how people fail interviews and break pipelines. When you borrow something, write in your build log where it came from and why it works.</p>' +

        '<h2>If you only have 4 weeks</h2>' +
        '<p>Do Modules 2, 5, 6, 7, 9 and the capstone milestones. That is the minimum viable path from "knows SQL and Python" to "has an orchestrated pipeline with tests and a dashboard". The rest — Docker internals, Airflow architecture, cloud, CI — can be layered on later, and the capstone lessons tell you exactly which parts are optional.</p>' +
        foot() +
      '</div>'
    );
    scrollTop();
  }

  function viewModule(modId) {
    var mod = moduleById(modId);
    if (!mod) return viewNotFound();
    document.title = mod.title + ' · ' + C.meta.code;
    topbar([{ label: 'Syllabus', href: '#/syllabus' }, { label: mod.title }]);
    setActiveNav(null, mod.id);

    var pr = modProgress(mod);
    var mins = mod.lessons.reduce(function (a, l) { return a + l.minutes; }, 0);
    var idx = C.modules.indexOf(mod);
    var prev = C.modules[idx - 1], nextMod = C.modules[idx + 1];

    var rows = mod.lessons.map(function (l, i) {
      var done = !!data.lessons[l.id];
      return '<a class="lesson-row' + (done ? ' is-done' : '') + '" href="' + lessonHref(mod.id, l.id) + '">' +
        '<span class="lesson-num">' + (done ? '✓' : (i + 1 < 10 ? '0' : '') + (i + 1)) + '</span>' +
        '<span class="t">' + esc(l.title) + '</span>' +
        (l.kind === 'lab' ? '<span class="badge lab">Lab</span>' : '<span class="badge">Read</span>') +
        '<span class="min">' + l.minutes + ' min</span></a>';
    }).join('');

    var outcomes = (mod.outcomes || []).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('');

    setView(
      '<div class="wrap">' +
        '<div class="mod-hero">' +
          '<p class="kicker">' + esc(mod.label || mod.chip) + '</p>' +
          '<h1>' + esc(mod.title) + '</h1>' +
          '<p class="lede">' + esc(mod.blurb) + '</p>' +
          '<div class="meta-row">' +
            '<span class="pill">' + mod.lessons.length + ' lessons</span>' +
            '<span class="pill">' + mins + ' min</span>' +
            '<span class="pill">' + pr.pct + '% complete</span>' +
            (data.quizzes[mod.id] ? '<span class="pill solid">Check: ' + data.quizzes[mod.id].score + '/' + data.quizzes[mod.id].total + '</span>' : '') +
          '</div>' +
        '</div>' +

        '<div class="grid grid-2" style="margin-bottom:26px">' +
          '<div class="card"><span class="tag">By the end of this module</span><ul>' + outcomes + '</ul></div>' +
          '<div class="card"><span class="tag">Why it matters</span><p>' + esc(mod.why) + '</p></div>' +
        '</div>' +

        '<h2 style="margin-top:0">Lessons</h2>' +
        '<div class="lesson-list">' + rows + '</div>' +

        '<div id="quiz-slot" style="margin-top:38px"></div>' +

        '<div class="pager" style="margin-top:34px">' +
          (prev ? '<a href="#/module/' + prev.id + '"><span>Previous module</span>← ' + esc(prev.title) + '</a>' : '<a class="spacer"></a>') +
          (nextMod ? '<a class="next" href="#/module/' + nextMod.id + '"><span>Next module</span>' + esc(nextMod.title) + ' →</a>' : '<a class="spacer"></a>') +
        '</div>' +
        foot() +
      '</div>'
    );

    renderQuiz(mod, document.getElementById('quiz-slot'));
    scrollTop();
  }

  function renderQuiz(mod, slot) {
    if (!slot) return;
    var qs = QUIZZES[mod.id] || [];
    if (!qs.length) return;
    var saved = data.quizzes[mod.id];

    slot.innerHTML = '<section class="quiz" id="quiz">' +
      '<h2>Module check</h2>' +
      '<p class="dim" style="font-size:.88rem">' + qs.length + ' questions. Answer them, then check. Nothing is submitted anywhere — this is your own gauge of whether the ideas landed.</p>' +
      qs.map(function (q, qi) {
        return '<div class="q" data-q="' + qi + '">' +
          '<p class="stem">' + (qi + 1) + '. ' + inline(q.q) + '</p>' +
          q.options.map(function (o, oi) {
            return '<label class="opt" data-oi="' + oi + '"><input type="radio" name="q' + qi + '" value="' + oi + '"><span>' + inline(o) + '</span></label>';
          }).join('') +
          '<p class="why" hidden></p></div>';
      }).join('') +
      '<div class="quiz-foot"><button class="btn btn-primary" type="button" id="quiz-check">Check answers</button>' +
        '<span class="score" id="quiz-score">' + (saved ? 'Previous score: ' + saved.score + '/' + saved.total : '') + '</span></div>' +
      '</section>';

    var btn = document.getElementById('quiz-check');
    btn.addEventListener('click', function () {
      var score = 0;
      qs.forEach(function (q, qi) {
        var wrap = slot.querySelector('[data-q="' + qi + '"]');
        var picked = wrap.querySelector('input:checked');
        var why = wrap.querySelector('.why');
        wrap.querySelectorAll('.opt').forEach(function (o) {
          o.classList.remove('correct', 'wrong');
        });
        var correctLabel = wrap.querySelector('[data-oi="' + q.answer + '"]');
        if (correctLabel) correctLabel.classList.add('correct');
        if (picked) {
          var pi = +picked.value;
          if (pi === q.answer) score++;
          else {
            var wrongLabel = wrap.querySelector('[data-oi="' + pi + '"]');
            if (wrongLabel) wrongLabel.classList.add('wrong');
          }
        }
        why.hidden = false;
        why.innerHTML = '<b>' + (picked && +picked.value === q.answer ? 'Correct.' : 'Answer: ' + esc(q.options[q.answer]) + '.') +
          '</b> ' + inline(q.why);
      });
      data.quizzes[mod.id] = { score: score, total: qs.length };
      save();
      var out = document.getElementById('quiz-score');
      out.textContent = 'Score: ' + score + '/' + qs.length + (score === qs.length ? ' — clean sweep.' : ' — reread the lessons behind the misses.');
      toast('Module check recorded: ' + score + '/' + qs.length);
    });
  }

  function viewLesson(modId, lessonId) {
    var mod = moduleById(modId);
    if (!mod) return viewNotFound();
    var lesson = lessonById(mod, lessonId);
    if (!lesson) return viewNotFound();

    document.title = lesson.title + ' · ' + mod.title;
    topbar([{ label: 'Syllabus', href: '#/syllabus' }, { label: mod.title, href: '#/module/' + mod.id }, { label: lesson.title }]);
    setActiveNav(null, mod.id);

    getBodies(mod).then(function (map) {
      var body = map[lesson.id];
      var flatIdx = flat.findIndex(function (f) { return f.id === lesson.id; });
      var prev = flat[flatIdx - 1], next = flat[flatIdx + 1];
      var done = !!data.lessons[lesson.id];

      var bodyHTML;
      if (body) {
        bodyHTML = '<div class="prose">' + md(body, { lessonId: lesson.id }) + '</div>';
      } else {
        bodyHTML = '<div class="callout c-warn"><p class="c-title">Content missing</p><p>No lesson body was found for <code>' +
          esc(lesson.id) + '</code> in <code>assets/content/' + esc(mod.id) + '.txt</code>' +
          (bodyErrors[mod.id] ? ' (' + esc(bodyErrors[mod.id]) + ')' : '') + '.</p></div>';
      }

      setView(
        '<div class="wrap">' +
          '<div class="lesson-head">' +
            '<p class="kicker">' + esc(mod.chip) + ' · ' + esc(mod.title) + '</p>' +
            '<h1>' + esc(lesson.title) + '</h1>' +
            '<div class="lesson-meta">' +
              '<span class="badge' + (lesson.kind === 'lab' ? ' lab' : '') + '">' + (lesson.kind === 'lab' ? 'Lab' : 'Lesson') + '</span>' +
              '<span>' + lesson.minutes + ' min</span><span>·</span>' +
              '<span>Lesson ' + (flatIdx + 1) + ' of ' + TOTAL + '</span>' +
              (done ? '<span class="pill" style="margin-left:auto;border-color:#c6dfd9;background:#f1f7f3;color:#0f6b63">Completed</span>' : '') +
            '</div>' +
          '</div>' +
          bodyHTML +
          '<div class="lesson-foot">' +
            '<div class="done-bar">' +
              '<p>' + (done ? 'Marked complete. You can unmark it if you want to reread later.' : 'Finished this one? Mark it complete — your progress stays in this browser.') + '</p>' +
              '<button class="btn btn-primary btn-sm" type="button" data-done="' + lesson.id + '">' +
                (done ? 'Undo complete' : 'Mark complete ✓') + '</button>' +
            '</div>' +
            '<div class="pager">' +
              (prev ? '<a href="' + lessonHref(prev.moduleId, prev.id) + '"><span>Previous</span>← ' + esc(prev.title) + '</a>' : '<a class="spacer"></a>') +
              (next ? '<a class="next" href="' + lessonHref(next.moduleId, next.id) + '"><span>Next</span>' + esc(next.title) + ' →</a>' : '<a class="spacer"></a>') +
            '</div>' +
          '</div>' +
          foot() +
        '</div>'
      );

      data.last = lesson.id;
      save();
      scrollTop();
    });
  }

  function viewGlossary() {
    document.title = 'Glossary & resources · ' + C.meta.code;
    topbar([{ label: 'Glossary & resources' }]);
    setActiveNav('glossary', null);

    var terms = EXTRAS.glossary.map(function (g) {
      return '<div class="gloss-item" data-term="' + esc((g.term + ' ' + g.def).toLowerCase()) + '">' +
        '<dt>' + esc(g.term) + '</dt><dd>' + inline(g.def) + '</dd></div>';
    }).join('');

    var res = EXTRAS.resources.map(function (r) {
      return '<div class="res-item"><a href="' + r.url + '" target="_blank" rel="noopener">' + esc(r.name) + '</a>' +
        '<p>' + esc(r.note) + '</p></div>';
    }).join('');

    setView(
      '<div class="wrap">' +
        '<p class="kicker">Reference</p>' +
        '<h1>Glossary &amp; resources</h1>' +
        '<p class="lede">The vocabulary you need to sound like an engineer, and the documentation worth bookmarking. Skim the glossary now, come back to it when a lesson uses a word you have not internalised.</p>' +
        '<div class="search-bar"><input id="gloss-q" type="search" placeholder="Filter terms — try grain, idempotent, SCD, freshness…" aria-label="Filter glossary terms"></div>' +
        '<dl class="gloss" id="gloss-list">' + terms + '</dl>' +
        '<p class="gloss-empty" id="gloss-empty" hidden>No term matches that filter.</p>' +
        '<h2>Reference shelf</h2>' +
        '<p class="dim" style="font-size:.9rem">These are the primary sources. When a lesson points you at one, read the linked page rather than a random blog post.</p>' +
        '<div class="res-grid">' + res + '</div>' +
        foot() +
      '</div>'
    );

    var input = document.getElementById('gloss-q');
    var list = document.getElementById('gloss-list');
    var empty = document.getElementById('gloss-empty');
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      list.querySelectorAll('.gloss-item').forEach(function (el) {
        var hit = !q || el.getAttribute('data-term').indexOf(q) !== -1;
        el.hidden = !hit;
        if (hit) shown++;
      });
      empty.hidden = shown !== 0;
    });
    scrollTop();
  }

  function viewNotFound() {
    document.title = 'Not found · ' + C.meta.code;
    topbar([{ label: 'Not found' }]);
    setActiveNav(null, null);
    setView('<div class="wrap"><p class="kicker">404</p><h1>That page is not here.</h1>' +
      '<p class="lede">The link may be old, or the module id may be misspelled.</p>' +
      '<p><a class="btn btn-primary" href="#/">Back to the course home</a></p></div>');
  }

  /* ---------------- router ---------------- */

  function parseHash() {
    var h = (location.hash || '').replace(/^#/, '');
    var parts = h.split('/').filter(Boolean);
    if (!parts.length) return { view: 'home' };
    if (parts[0] === 'syllabus') return { view: 'syllabus' };
    if (parts[0] === 'glossary') return { view: 'glossary' };
    if (parts[0] === 'module' && parts[1]) {
      if (parts[2] === 'lesson' && parts[3]) return { view: 'lesson', moduleId: parts[1], lessonId: parts[3] };
      return { view: 'module', moduleId: parts[1] };
    }
    return { view: 'notfound' };
  }

  function render() {
    var token = ++renderToken;
    var r = parseHash();
    if (r.view === 'lesson') {
      /* keep token check inside the async chain via a microtask guard */
      viewLesson(r.moduleId, r.lessonId);
      return;
    }
    if (r.view === 'module') return viewModule(r.moduleId);
    if (r.view === 'syllabus') return viewSyllabus();
    if (r.view === 'glossary') return viewGlossary();
    if (r.view === 'home') return viewHome();
    return viewNotFound();
  }

  /* ---------------- events ---------------- */

  document.addEventListener('click', function (e) {
    var t = e.target;

    var copyBtn = t.closest ? t.closest('[data-copy]') : null;
    if (copyBtn) {
      var pre = copyBtn.closest('.code').querySelector('pre');
      var text = pre ? pre.innerText : '';
      var done = function () {
        copyBtn.textContent = 'Copied';
        copyBtn.classList.add('ok');
        setTimeout(function () { copyBtn.textContent = 'Copy'; copyBtn.classList.remove('ok'); }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
      return;
    }

    var menu = t.closest ? t.closest('[data-menu]') : null;
    if (menu) { document.body.classList.toggle('nav-open'); return; }

    if (t.id === 'scrim') { document.body.classList.remove('nav-open'); return; }

    var doneBtn = t.closest ? t.closest('[data-done]') : null;
    if (doneBtn) {
      var id = doneBtn.getAttribute('data-done');
      var nowDone = !data.lessons[id];
      if (nowDone) data.lessons[id] = true; else delete data.lessons[id];
      save();
      syncProgress();
      doneBtn.textContent = nowDone ? 'Undo complete' : 'Mark complete ✓';
      var bar = doneBtn.closest('.done-bar');
      if (bar) {
        var p = bar.querySelector('p');
        if (p) p.textContent = nowDone
          ? 'Marked complete. You can unmark it if you want to reread later.'
          : 'Finished this one? Mark it complete — your progress stays in this browser.';
      }
      var pillRow = document.querySelector('.lesson-meta');
      if (pillRow) {
        var existing = pillRow.querySelector('.pill[data-done-pill]');
        if (nowDone && !existing) {
          var span = document.createElement('span');
          span.className = 'pill';
          span.setAttribute('data-done-pill', '1');
          span.style.cssText = 'margin-left:auto;border-color:#c6dfd9;background:#f1f7f3;color:#0f6b63';
          span.textContent = 'Completed';
          pillRow.appendChild(span);
        } else if (!nowDone && existing) {
          existing.remove();
        }
      }
      toast(nowDone ? 'Lesson complete' : 'Marked incomplete');
      return;
    }

    var a = t.closest ? t.closest('a') : null;
    if (a && a.getAttribute('href') && a.getAttribute('href').charAt(0) === '#') {
      document.body.classList.remove('nav-open');
    }
  });

  document.addEventListener('change', function (e) {
    var cb = e.target;
    if (!cb || !cb.getAttribute || !cb.getAttribute('data-task')) return;
    var key = cb.getAttribute('data-task');
    if (cb.checked) data.tasks[key] = true; else delete data.tasks[key];
    save();
  });

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (err) { toast('Copy failed — select the code manually'); }
    document.body.removeChild(ta);
  }

  window.addEventListener('hashchange', function () {
    render();
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.body.classList.remove('nav-open');
  });

  /* ---------------- boot ---------------- */

  buildChrome();
  render();

  window.DE501 = {
    reset: function () { localStorage.removeItem(KEY); location.reload(); },
    stats: function () { return { total: TOTAL, done: doneCount(), minutes: TOTAL_MIN }; }
  };
})();
