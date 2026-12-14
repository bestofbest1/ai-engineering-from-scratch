(function () {
  var screen = location.pathname.split('/').filter(Boolean).pop() || 'screen';

  function send(evt) {
    try {
      return fetch('/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ screen: screen }, evt)),
      }).then(function (res) { return res.ok; }, function () { return false; });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  window.lessonScreen = { screen: screen, send: send };

  document.addEventListener('click', function (e) {
    var choice = e.target && e.target.closest ? e.target.closest('[data-question] [data-choice]') : null;
    if (choice) {
      var q = choice.closest('[data-question]');
      var siblings = q.querySelectorAll('.ls-choice.is-picked, [data-choice].is-picked');
      Array.prototype.forEach.call(siblings, function (el) {
        el.classList.remove('is-picked');
      });
      choice.classList.add('is-picked');
      var sent = q.querySelector('.ls-sent');
      if (!sent) {
        sent = document.createElement('p');
        sent.className = 'ls-sent';
        sent.setAttribute('role', 'status');
        sent.setAttribute('aria-live', 'polite');
        q.appendChild(sent);
      }
      var ticket = (q._lsTicket || 0) + 1;
      q._lsTicket = ticket;
      sent.textContent = 'Sending to your tutor.';
      send({
        type: 'choice',
        question: q.getAttribute('data-question') || '',
        choice: choice.getAttribute('data-choice') || '',
        text: (choice.textContent || '').trim().slice(0, 500),
      }).then(function (ok) {
        if (q._lsTicket !== ticket) return;
        sent.textContent = ok ? 'Sent to your tutor. You can also answer in the terminal.' : 'Not sent. Give your answer in the terminal.';
      });
      return;
    }
    var part = e.target && e.target.closest ? e.target.closest('[data-part]') : null;
    if (part) {
      send({
        type: 'part',
        part: part.getAttribute('data-part') || '',
        label: part.getAttribute('data-label') || (part.textContent || '').trim().slice(0, 500),
      });
    }
  });

  // Study additions: ask box, submit button, Python playground (Pyodide).
  function status(box, msg) {
    var el = box.querySelector('.ls-sent');
    if (!el) {
      el = document.createElement('p');
      el.className = 'ls-sent';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      box.appendChild(el);
    }
    el.textContent = msg;
  }
  function sentMsg(ok) { return ok ? '튜터에게 보냈습니다. 답은 이 화면에 올라옵니다.' : '보내지 못했습니다. 터미널에 적어 주세요.'; }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var ask = t.closest('[data-ask-send]');
    if (ask) {
      var box = ask.closest('.ls-ask');
      var ta = box.querySelector('textarea');
      var text = (ta.value || '').trim();
      if (!text) { status(box, '질문을 입력해 주세요.'); return; }
      send({ type: 'note', question: 'ask', text: text }).then(function (ok) {
        status(box, sentMsg(ok));
        if (ok) setPending(true, 'ask');
        if (ok) ta.value = '';
      });
      return;
    }
    var sub = t.closest('[data-submit]');
    if (sub) {
      var parts = [];
      document.querySelectorAll('[data-question]').forEach(function (q) {
        var p = q.querySelector('.is-picked');
        parts.push(q.getAttribute('data-question') + '=' + (p ? p.getAttribute('data-choice') : '-'));
      });
      document.querySelectorAll('textarea[data-answer]').forEach(function (a) {
        parts.push(a.getAttribute('data-answer') + ': ' + (a.value || '').trim());
      });
      send({ type: 'note', question: 'submit', text: parts.join('\n') }).then(function (ok) {
        status(sub.parentNode, sentMsg(ok));
        if (ok) setPending(true, 'submit:' + Array.prototype.indexOf.call(document.querySelectorAll('[data-submit]'), sub));
      });
      return;
    }
    var run = t.closest('[data-play-run]');
    if (run) { runPlay(run.closest('[data-play]')); return; }
    var psub = t.closest('[data-play-submit]');
    if (psub) {
      var pb = psub.closest('[data-play]');
      var code = playCode(pb);
      var out = pb.querySelector('.ls-play-out').textContent;
      send({ type: 'note', question: 'play:' + pb.getAttribute('data-play'), text: 'CODE:\n' + code + '\n\nOUTPUT:\n' + out }).then(function (ok) {
        status(pb, sentMsg(ok));
        if (ok) setPending(true, 'play:' + pb.getAttribute('data-play'));
      });
    }
  });

  // Code editor for playgrounds: CodeMirror 5 with Python mode, line numbers.
  var CM = 'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/';
  function playCode(box) {
    return box._cm ? box._cm.getValue() : box.querySelector('textarea').value;
  }
  function loadCss(href) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
  }
  function loadJs(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function initEditors() {
    var boxes = document.querySelectorAll('[data-play]');
    if (!boxes.length) return;
    loadCss(CM + 'lib/codemirror.css');
    loadJs(CM + 'lib/codemirror.js').then(function () {
      return Promise.all([loadJs(CM + 'mode/python/python.js'), loadJs(CM + 'addon/edit/matchbrackets.js'),
        loadJs(CM + 'addon/edit/closebrackets.js'), loadJs(CM + 'addon/comment/comment.js')]);
    }).then(function () {
      boxes.forEach(function (box) {
        var ta = box.querySelector('textarea');
        box._cm = window.CodeMirror.fromTextArea(ta, {
          mode: 'python', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false,
          matchBrackets: true, autoCloseBrackets: true, viewportMargin: Infinity,
          extraKeys: {
            // Like VS Code: Tab indents a selection or moves to the next 4-space stop.
            Tab: function (cm) {
              if (cm.somethingSelected()) cm.indentSelection('add');
              else cm.execCommand('insertSoftTab');
            },
            'Shift-Tab': function (cm) { cm.indentSelection('subtract'); },
            Backspace: function (cm) {
              // Inside leading spaces, delete back to the previous 4-space stop.
              if (!cm.somethingSelected()) {
                var c = cm.getCursor(), before = cm.getLine(c.line).slice(0, c.ch);
                if (c.ch > 0 && /^ +$/.test(before)) {
                  var n = ((c.ch - 1) % 4) + 1;
                  cm.replaceRange('', { line: c.line, ch: c.ch - n }, c);
                  return;
                }
              }
              return window.CodeMirror.Pass;
            },
            'Cmd-/': 'toggleComment',
            'Ctrl-/': 'toggleComment',
            'Cmd-Enter': function () { runPlay(box); },
            'Ctrl-Enter': function () { runPlay(box); },
          },
        });
        var saved = loadState().play[box.getAttribute('data-play')];
        if (saved && typeof saved.code === 'string') box._cm.setValue(saved.code);
        box._cm.on('changes', saveState);
      });
      restoreScroll();
    }).catch(function () { /* plain textarea still works */ });
  }

  // Keep what the learner did on this screen (picked options, typed answers, editor code,
  // run output, scroll) across reloads: the screen reloads whenever the tutor adds an answer.
  var STATE_KEY = 'ls-state:' + screen;
  function loadState() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem(STATE_KEY) || 'null'); } catch (e) {}
    st = st || {};
    st.choices = st.choices || {}; st.answers = st.answers || {}; st.play = st.play || {};
    return st;
  }
  function saveState() {
    var st = { choices: {}, answers: {}, play: {}, ask: '', scroll: window.scrollY };
    document.querySelectorAll('[data-question]').forEach(function (q) {
      var p = q.querySelector('.is-picked');
      if (p) st.choices[q.getAttribute('data-question')] = p.getAttribute('data-choice');
    });
    document.querySelectorAll('textarea[data-answer]').forEach(function (t) {
      st.answers[t.getAttribute('data-answer')] = t.value;
    });
    document.querySelectorAll('[data-play]').forEach(function (b) {
      var out = b.querySelector('.ls-play-out');
      st.play[b.getAttribute('data-play')] = { code: playCode(b), out: out ? out.textContent : '' };
    });
    var ask = document.querySelector('.ls-ask textarea');
    if (ask) st.ask = ask.value;
    try { localStorage.setItem(STATE_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function restoreScroll() {
    if (jumped) return;
    var y = loadState().scroll;
    if (typeof y === 'number') window.scrollTo(0, y);
  }
  function restoreState() {
    var st = loadState();
    Object.keys(st.choices).forEach(function (q) {
      var el = document.querySelector('[data-question="' + q + '"] [data-choice="' + st.choices[q] + '"]');
      if (el) el.classList.add('is-picked');
    });
    Object.keys(st.answers).forEach(function (k) {
      var t = document.querySelector('textarea[data-answer="' + k + '"]');
      if (t) t.value = st.answers[k];
    });
    document.querySelectorAll('[data-play]').forEach(function (b) {
      var p = st.play[b.getAttribute('data-play')];
      if (!p) return;
      if (typeof p.code === 'string') b.querySelector('textarea').value = p.code;
      var out = b.querySelector('.ls-play-out');
      if (out && p.out) out.textContent = p.out;
    });
    var ask = document.querySelector('.ls-ask textarea');
    if (ask && st.ask) ask.value = st.ask;
    restoreScroll();
  }
  document.addEventListener('input', saveState);
  document.addEventListener('click', function () { setTimeout(saveState, 0); });
  var scrollTimer = null;
  window.addEventListener('scroll', function () {
    clearTimeout(scrollTimer); scrollTimer = setTimeout(saveState, 200);
  });
  // While the tutor works on a send, show a banner; when a new answer appears, jump to it.
  var PEND_KEY = 'ls-pending:' + screen;
  function answerCount() { return document.querySelectorAll('.ls-answer:not(.ls-answer-pending)').length; }
  // While the tutor works on a send, show a "checking" line right where the answer will appear.
  function anchorEl(anchor) {
    if (!anchor) return null;
    if (anchor === 'ask') return document.querySelector('.ls-ask');
    var m = /^submit:(\d+)$/.exec(anchor);
    if (m) { var b = document.querySelectorAll('[data-submit]')[+m[1]]; return b ? b.parentNode : null; }
    m = /^play:(.+)$/.exec(anchor);
    if (m) return document.querySelector('[data-play="' + m[1] + '"]');
    return null;
  }
  function banner(show, anchor) {
    var b = document.getElementById('ls-pending');
    if (b) b.remove();
    document.querySelectorAll('[data-submit], [data-play-submit], [data-ask-send]').forEach(function (x) { x.disabled = false; });
    if (!show) return;
    var at = anchorEl(anchor);
    b = document.createElement('div');
    b.id = 'ls-pending';
    b.className = 'ls-answer ls-answer-pending';
    b.setAttribute('role', 'status');
    b.setAttribute('aria-live', 'polite');
    b.innerHTML = '<span class="ls-spinner"></span><span>튜터가 확인하고 있어요. 채점과 해설이 여기에 표시됩니다. (보통 10~40초)</span>';
    // Put it after any answers already posted below the same button, where the new one will go.
    var after = at;
    while (after && after.nextElementSibling && after.nextElementSibling.classList.contains('ls-answer')) after = after.nextElementSibling;
    if (at && at.classList.contains('ls-ask')) at.appendChild(b);
    else if (after) after.parentNode.insertBefore(b, after.nextSibling);
    else document.querySelector('.ls-page').appendChild(b);
    // Same button cannot send twice while waiting.
    var btn = at && (at.matches('[data-submit]') ? at : at.querySelector('[data-submit], [data-play-submit], [data-ask-send]'));
    if (btn) btn.disabled = true;
  }
  function setPending(on, anchor) {
    try {
      if (on) localStorage.setItem(PEND_KEY, JSON.stringify({ at: Date.now(), count: answerCount(), anchor: anchor || '' }));
      else localStorage.removeItem(PEND_KEY);
    } catch (e) {}
    banner(on, anchor);
  }
  function checkPending() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(PEND_KEY) || 'null'); } catch (e) {}
    if (!p) return false;
    if (Date.now() - p.at > 15 * 60 * 1000) { setPending(false); return false; }
    var all = document.querySelectorAll('.ls-answer:not(.ls-answer-pending)');
    if (all.length > p.count) {
      setPending(false);
      var el = all[all.length - 1];
      el.classList.add('is-new');
      setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150);
      return true;
    }
    banner(true, p.anchor);
    return false;
  }

  function boot() { restoreState(); initEditors(); jumped = checkPending(); }
  var jumped = false;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  var pyReady = null;
  function loadPy() {
    if (pyReady) return pyReady;
    pyReady = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = PYODIDE + 'pyodide.js';
      s.onload = function () { window.loadPyodide({ indexURL: PYODIDE }).then(resolve, reject); };
      s.onerror = function () { reject(new Error('Pyodide를 불러오지 못했습니다.')); };
      document.head.appendChild(s);
    });
    pyReady.catch(function () { pyReady = null; });
    return pyReady;
  }
  function runPlay(box) {
    var out = box.querySelector('.ls-play-out');
    var code = playCode(box);
    out.textContent = 'Python 준비 중... (처음 한 번은 몇 초 걸립니다)';
    loadPy().then(function (py) {
      var buf = [];
      py.setStdout({ batched: function (l) { buf.push(l); } });
      py.setStderr({ batched: function (l) { buf.push(l); } });
      try {
        py.runPython(code);
      } catch (err) {
        buf.push(String(err.message || err).split('\n').slice(-6).join('\n'));
      }
      out.textContent = buf.join('\n') || '(출력 없음)';
      saveState();
    }, function (err) { out.textContent = String(err.message || err); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && e.target && e.target.matches && e.target.matches('[data-play] textarea') && !e.target.closest('[data-play]')._cm) {
      e.preventDefault();
      var ta = e.target, a = ta.selectionStart;
      ta.value = ta.value.slice(0, a) + '    ' + ta.value.slice(ta.selectionEnd);
      ta.selectionStart = ta.selectionEnd = a + 4;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && e.target && e.target.closest) {
      var pb = e.target.closest('[data-play]');
      if (pb && !pb._cm) { e.preventDefault(); runPlay(pb); }
    }
  });

  window.addEventListener('storage', function (e) {
    if (e.key !== 'theme' && e.key !== null) return;
    var t = localStorage.getItem('theme');
    if (t !== 'light' && t !== 'dark') {
      t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', t);
  });
})();
