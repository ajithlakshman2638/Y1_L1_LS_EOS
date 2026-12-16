/* ==========================================================
   app.js – screens, navigation, header tools and floating actions
   (one primary action floats in the workspace; no Back, Reset or footer).
   Game progression is separate from scoring: badges unlock on
   completion, never on correctness. Answers lock on each CTA.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, esc = App.esc, img = App.img, icon = App.icon;
  var $ = function (id) { return document.getElementById(id); };
  var host, titleEl, kickerEl, taskEl, btnNext, btnNextLabel, workspace, appEl;
  var view = null; // current screen controller: { cta(), back(), progress() }
  var line = 0;    // dialogue line index

  var BADGE_COL = { 1: ['#1f9d8b', '#127566'], 2: ['#e0603a', '#b04322'], 3: ['#8a3fc4', '#6a2a9c'] };
  var BADGE_GLYPH = {
    1: '<circle cx="50" cy="52" r="12" fill="#fff"/><path d="M50 26v8M28 52h8M64 52h8M34 36l6 6M66 36l-6 6M30 68h40" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    2: '<path d="M34 46c0-22 32-22 32 0 0 12-10 12-10 22 0 9-13 9-14 1" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M43 47c0-10 14-10 14 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    3: '<path d="M50 69C22 52 28 30 40 30c6 0 10 5 10 8 0-3 4-8 10-8 12 0 18 22-10 39z" fill="#fff"/>'
  };
  App.badgeSvg = function (n, earned, size) {
    var c = earned ? BADGE_COL[n] : ['#cfc8dc', '#b3aac4'];
    return '<svg class="badge-svg" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<path d="M30 70 L22 98 L36 90 L44 99 L50 74Z" fill="' + c[1] + '"/><path d="M70 70 L78 98 L64 90 L56 99 L50 74Z" fill="' + c[1] + '"/>' +
      '<circle cx="50" cy="48" r="38" fill="' + c[0] + '" stroke="#fff" stroke-width="5"/><circle cx="50" cy="48" r="30" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-dasharray="4 4"/>' +
      BADGE_GLYPH[n] + '</svg>';
  };

  App.SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>';

  function setTask(t) {
    if (taskEl.textContent === t) return;
    taskEl.textContent = t || ''; taskEl.classList.remove('is-new'); void taskEl.offsetWidth; taskEl.classList.add('is-new');
  }
  function setTitle(t, kicker) { titleEl.firstChild.nodeValue = t; kickerEl.textContent = kicker || ''; }

  /* ---------------- mission progress ---------------- */
  function renderProgress(step) {
    var steps = $('progressSteps'), fill = $('progressFill'), s = App.State.get();
    var zone = step.zone, items, cur = -1, done = 0;
    if (zone) {
      var qs = []; App.MISSIONS.forEach(function (m, qi) { if (App.FLOW.some(function (f) { return f.type === 'mission' && f.q === qi && f.zone === zone; })) qs.push(qi); });
      items = qs.map(function (qi) { return { label: App.MISSIONS[qi].short, n: qi + 1, done: !!s.locked[window.CONTENT.questions[qi].qid], cur: step.type === 'mission' && step.q === qi }; });
    } else {
      items = App.ZONES.map(function (z) { return { label: z.name, n: z.n, done: s.badges.indexOf(z.n) > -1, cur: false }; });
    }
    steps.style.gridTemplateColumns = 'repeat(' + items.length + ',1fr)';
    steps.innerHTML = items.map(function (it, i) {
      if (it.done) done++; if (it.cur) cur = i;
      return '<li class="pstep is-' + (it.done ? 'done' : it.cur ? 'active' : 'open') + (it.cur ? ' is-current' : '') + '"><span class="pstep__dot"><span class="pstep__num">' + it.n + '</span>' + icon('check', 'pstep__ok') + '</span><span class="pstep__label">' + esc(it.label) + '</span></li>';
    }).join('');
    var segs = Math.max(1, items.length - 1);
    var pos = cur > -1 ? cur / segs : (done ? Math.min(1, (done - 1) / segs) : 0);
    if (!zone && done === items.length) pos = 1;
    if (zone && step.type !== 'mission') pos = done ? Math.min(1, (done - 1) / segs) : 0;
    fill.style.width = (pos * 100) + '%';
    var tr = $('progressTrack'); tr.style.left = tr.style.right = (50 / items.length) + '%';
  }

  function renderBadges() {
    var s = App.State.get();
    $('badgePill').innerHTML = App.ZONES.map(function (z) {
      return '<span class="bp' + (s.badges.indexOf(z.n) > -1 ? ' is-on' : '') + '" title="' + esc(z.badge) + '">' + App.badgeSvg(z.n, s.badges.indexOf(z.n) > -1, 30) + '</span>';
    }).join('');
    $('badgePill').setAttribute('aria-label', s.badges.length + ' of 3 journal pages collected');
  }

  /* ---------------- screens ---------------- */
  var Screens = {};

  Screens.title = function (stage) {
    workspace.classList.add('is-full');
    setTitle('One Good School Day', 'Level 1 · Life Skills');
    stage.innerHTML = '<div class="title-scr" style="background-image:url(' + App.IMG + 'Scenes/title.jpg)">' +
      '<div class="title-card pop-in"><p class="title-card__kicker">Be the class helper</p><h2 class="title-card__h">One Good School Day</h2>' +
      '<p class="title-card__p">Help your friends through the <b>morning</b>, <b>recess</b> and <b>afternoon</b>, and collect three pages of your Good Day journal.</p>' +
      '<ul class="title-card__zones">' + App.ZONES.map(function (z) { return '<li>' + App.badgeSvg(z.n, true, 42) + '<span><b>' + esc(z.name) + '</b>' + esc(z.place) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="title-card__note">Take your time. You can change your choice until you press the big pink button.</p></div>' +
      img('Characters/mina.png', 'Mina', 'title-scr__char title-scr__char--a') + img('Characters/ayaan.png', 'Ayaan', 'title-scr__char title-scr__char--b') + '</div>';
    var at = App.State.get().resumeAt;
    return { cta: function () { return at ? { label: 'Continue My Day', go: true, resume: true } : { label: 'Start the Day', go: true }; } };
  };

  Screens.dialog = function (stage, step) {
    var d = App.DIALOGUE[step.id], who = App.CHARS[d.who];
    workspace.classList.add('is-full');
    setTitle(step.id === 'finale' ? 'Our Good Day' : step.id === 'opening' ? 'Welcome, Class Helper' : App.ZONES[step.zone - 1].place, step.zone ? 'Milestone ' + step.zone : '');
    var cast = step.id === 'finale' ? '<div class="cast">' + ['mina', 'ayaan', 'sameera', 'kabir', 'rahul', 'kim'].map(function (c) { return img(App.CHARS[c].img, App.CHARS[c].name); }).join('') + '</div>' : '';
    stage.innerHTML = '<div class="dlg' + (cast ? ' dlg--finale' : '') + '" style="background-image:url(' + App.IMG + d.scene + ')">' + cast +
      img(who.img, who.name, 'dlg__char') +
      '<div class="dlg__bubble"><p class="dlg__name">' + esc(who.name) + '</p><p class="dlg__text" id="dlgText"></p><p class="dlg__count" id="dlgCount"></p></div></div>';
    if (step.id === 'finale') App.confetti(stage.firstChild, 80);
    function show() {
      var t = $('dlgText'); t.textContent = d.lines[line];
      t.classList.remove('is-new'); void t.offsetWidth; t.classList.add('is-new');
      $('dlgCount').textContent = d.lines.length > 1 ? (line + 1) + ' / ' + d.lines.length : '';
      App.Voice.say(step.id + '_' + (line + 1), d.lines[line], d.who);
    }
    show();
    return {
      cta: function () { return { label: line < d.lines.length - 1 ? 'Next' : (step.id === 'finale' ? 'See Your Certificate' : 'Continue'), go: line >= d.lines.length - 1, act: function () { line++; show(); Nav.refresh(); } }; }
    };
  };

  Screens.map = function (stage, step) {
    var s = App.State.get(), zone = App.ZONES[step.zone - 1];
    workspace.classList.add('is-full');
    setTitle('My School Day', '');
    stage.innerHTML = '<div class="map" style="background-image:url(' + App.IMG + 'Scenes/map.jpg)">' +
      App.ZONES.map(function (z) {
        var st = s.badges.indexOf(z.n) > -1 ? 'done' : z.n === step.zone ? 'next' : 'locked';
        return '<button type="button" class="zpin zpin--' + st + '" style="left:' + z.x + '%;top:' + z.y + '%" ' + (st === 'next' ? 'data-enter' : 'disabled') + ' aria-label="Milestone ' + z.n + ': ' + esc(z.name) + '">' +
          '<span class="zpin__badge">' + App.badgeSvg(z.n, st === 'done', 64) + (st === 'locked' ? '<span class="zpin__lock">' + icon('lock') + '</span>' : '') + '</span>' +
          '<span class="zpin__card"><small>Milestone ' + z.n + '</small><b>' + esc(z.name) + '</b>' +
          '<span class="zpin__chars">' + z.chars.map(function (c) { return img(App.CHARS[c].img, App.CHARS[c].name); }).join('') + '</span>' +
          '<em>' + (st === 'done' ? 'Page collected' : st === 'next' ? 'Tap to enter' : 'Locked') + '</em></span></button>';
      }).join('') +
      '<div class="ground" aria-label="Your journal pages">' + App.ZONES.map(function (z) {
        var on = s.badges.indexOf(z.n) > -1;
        return '<span class="ground__page' + (on ? ' is-on' : '') + '">' + (on ? App.badgeSvg(z.n, true, 56) + esc(z.badge) : 'Page ' + z.n) + '</span>';
      }).join('') + '</div></div>';
    var enter = stage.querySelector('[data-enter]');
    if (enter) enter.addEventListener('click', function () { if (this._used) return; this._used = true; Nav.go(+1); });
    App.Voice.say('map_' + step.zone, App.DIALOGUE.map.lines[step.zone - 1], 'teacher');
    return { cta: function () { return { label: 'Enter ' + zone.name, go: true }; } };
  };

  /* Nothing in box can be used until the clip has been heard; the bar follows its length.
     Returns a function that says whether we are still waiting. */
  function listenFirst(o) {
    var waiting = true, bar = $('listenBar'), first = 'Listen to the ' + o.what + ' first';
    o.replay.addEventListener('click', function () { if (!waiting) App.Voice.say(o.id, o.text, 'teacher'); });
    function hold(on) {
      waiting = on;
      if (o.hold) o.hold.inert = on;
      o.box.classList.toggle('is-waiting', on); o.replay.disabled = on;
      if (on) o.box.setAttribute('aria-busy', 'true'); else o.box.removeAttribute('aria-busy');
    }
    /* an early tap or key press does nothing except point to the bar */
    ['pointerdown', 'click', 'keydown'].forEach(function (t) {
      o.box.addEventListener(t, function (e) {
        if (!waiting || e.key === 'Tab') return;
        e.stopPropagation(); e.preventDefault();
        if (t !== 'click') { bar.classList.remove('is-nudge'); void bar.offsetWidth; bar.classList.add('is-nudge'); }
      }, true);
    });
    bar.hidden = false; bar.className = 'listen'; $('listenText').textContent = first;
    $('listenTrack').setAttribute('aria-label', o.what === 'story' ? 'Story voice-over' : 'Question voice-over');
    hold(true);
    App.Voice.say(o.id, o.text, 'teacher', {
      progress: function (p) {
        $('listenFill').style.width = (p * 100).toFixed(1) + '%'; $('listenTrack').setAttribute('aria-valuenow', Math.round(p * 100));
        if (p > 0 && p < 1) $('listenText').textContent = first;
      },
      blocked: function () { $('listenText').textContent = 'Tap anywhere to hear the ' + o.what; },
      end: function () {
        if (!o.box.isConnected) return;
        hold(false); bar.classList.add('is-done'); $('listenText').textContent = o.done; App.Sound.play('tap'); Nav.refresh();
      }
    });
    return function () { return waiting; };
  }

  /* the story, shown and read once before its questions */
  Screens.scene = function (stage, step) {
    var st = App.STORIES[step.n], zone = App.ZONES[step.zone - 1], n = st.first + 1;
    workspace.classList.remove('is-full');
    setTitle('Story Time', 'Milestone ' + step.zone);
    setTask('Listen to the story. ' + st.count + ' activities are about it.');
    stage.innerHTML = '<div class="scene-scr" style="background-image:linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.7)),url(' + App.IMG + zone.scene + ')">' +
      '<figure class="scene-card pop-in">' + img('Objects/q' + (n < 10 ? '0' : '') + n + '_s.jpg', '') +
      '<figcaption><p>' + esc(st.text) + '</p><button type="button" class="talk__play scene-card__play" id="btnReplay" aria-label="Hear it again" data-tip="Hear it again">' + App.SPK + '</button></figcaption></figure></div>';
    var box = stage.querySelector('.scene-scr');
    var waiting = listenFirst({ id: 'story_' + (step.n + 1), text: st.text, what: 'story', box: box, replay: $('btnReplay'), done: 'Ready!' });
    return { cta: function () { return { label: 'Start Activities', go: true, enabled: !waiting() }; } };
  };

  Screens.mission = function (stage, step) {
    var q = window.CONTENT.questions[step.q], m = App.MISSIONS[step.q], ch = App.CHARS[m.char], zone = App.ZONES[step.zone - 1];
    var clip = 'mission_' + (step.q < 9 ? '0' : '') + (step.q + 1);
    workspace.classList.remove('is-full');
    setTitle('Activity ' + (step.q + 1) + ' · ' + m.title, 'Milestone ' + step.zone);
    setTask(m.guide);
    stage.innerHTML = '<div class="mission-scr" style="background-image:linear-gradient(rgba(255,255,255,.72),rgba(255,255,255,.82)),url(' + App.IMG + zone.scene + ')">' +
      '<div class="talk">' + img(ch.img, ch.name, 'talk__face') +
        '<div class="talk__bubble"><p class="talk__say">' + esc(q.scenario) + '</p>' +
          '<p class="talk__ask"><span>Question</span>' + esc(q.stem) + '</p>' +
          '<button type="button" class="talk__play" id="btnReplay" aria-label="Hear it again" data-tip="Hear it again">' + App.SPK + '</button>' +
        '</div></div>' +
      '<div class="play"><div class="play__in" id="play"></div></div></div>';
    var play = $('play'), playBox = stage.querySelector('.play');
    var waiting = listenFirst({ id: clip, text: q.stem, what: 'question', box: playBox, hold: play, replay: $('btnReplay'), done: 'Your turn!' });
    var api = {
      get: function () { return App.State.answer(q.qid); },
      set: function (v) { App.State.setAnswer(q.qid, v); Nav.refresh(); }
    };
    App.Missions[step.q]($('play'), q, api);
    return {
      cta: function () { return { label: m.cta, go: true, enabled: !waiting() && App.isValid(q, api.get()), lock: q.qid }; },
      /* same short animation and message for every choice */
      onLock: function () { $('play').classList.add('is-locked'); $('play').insertAdjacentHTML('beforeend', '<div class="saved" role="status">' + icon('star') + ' Saved in your journal!</div>'); }
    };
  };

  Screens.badge = function (stage, step) {
    var z = App.ZONES[step.zone - 1], s = App.State.get();
    if (s.badges.indexOf(z.n) < 0) s.badges.push(z.n);
    workspace.classList.add('is-full');
    setTitle('Journal page collected!', 'Milestone ' + z.n);
    stage.innerHTML = '<div class="badge-scr"><div class="rays"></div>' +
      '<div class="badge-scr__b">' + App.badgeSvg(z.n, true, 220) + '</div>' +
      '<p class="badge-scr__k">Milestone ' + z.n + ' complete · ' + esc(z.name) + '</p><h2 class="badge-scr__h">' + esc(z.badge) + '</h2>' +
      '<p class="badge-scr__p">You finished all six activities. ' + (z.n < 3 ? 'The next part of the day is open!' : 'Your Good Day journal is complete!') + '</p></div>';
    renderBadges(); App.Sound.play('badge'); App.confetti(stage.firstChild, 70);
    App.Voice.say('badge_' + z.n, App.DIALOGUE.badge.lines[z.n - 1], 'teacher');
    return { cta: function () { return { label: z.n < 3 ? 'Back to the Map' : 'Finish the Day', go: true }; } };
  };

  Screens.trophy = function (stage) {
    workspace.classList.add('is-full');
    setTitle('Good Day Helper', '');
    stage.innerHTML = '<div class="badge-scr badge-scr--trophy" style="background-image:url(' + App.IMG + 'Scenes/celebration.jpg)"><div class="rays"></div>' +
      '<div class="merge">' + [1, 2, 3].map(function (n) { return '<span class="merge__b merge__b--' + n + '">' + App.badgeSvg(n, true, 110) + '</span>'; }).join('') +
      '<svg class="trophy" viewBox="0 0 120 140" aria-hidden="true"><path d="M30 12h60v30a30 30 0 0 1-60 0z" fill="#f6c343" stroke="#b07a00" stroke-width="4"/><path d="M30 20H14a14 14 0 0 0 16 26M90 20h16a14 14 0 0 1-16 26" fill="none" stroke="#b07a00" stroke-width="5"/><rect x="52" y="72" width="16" height="22" fill="#e0a92a"/><rect x="34" y="94" width="52" height="16" rx="4" fill="#410099"/><rect x="26" y="110" width="68" height="14" rx="4" fill="#33007a"/><path d="M60 22l5 10 11 1.6-8 7.8 1.9 11L60 47l-9.9 5.4 1.9-11-8-7.8L55 32z" fill="#fff"/></svg></div>' +
      '<div class="trophy-card"><p class="badge-scr__k">All 18 activities complete</p><h2 class="badge-scr__h">Good Day Helper</h2><p class="badge-scr__p">Press <b>Submit &amp; See Results</b> to finish your journal.</p></div></div>';
    App.Sound.play('badge'); App.confetti(stage.firstChild, 90);
    return { cta: function () { return { label: 'Submit & See Results', go: true, submit: true }; } };
  };

  /* shown only after the whole assessment has been submitted */
  function reviewHtml() {
    var s = App.State.get();
    return window.CONTENT.questions.map(function (q, i) {
      var a = s.answers[q.qid], mine = Array.isArray(a) ? a[0] : null, ok = mine === q.correct[0], n = 'q' + (i < 9 ? '0' : '') + (i + 1);
      return '<div class="review__row">' + img('Objects/' + n + '_' + (q.correct[0] + 1) + '.jpg', '') + '<div><b>' + (i + 1) + '. ' + esc(q.stem) + '</b>' +
        '<p><span class="tag' + (ok ? ' is-ok' : '') + '">' + (ok ? 'You got it' : 'Let’s learn') + '</span>You chose: ' + esc(mine != null ? q.options[mine] : 'No answer') + '</p>' +
        (ok ? '' : '<p>Answer: ' + esc(q.options[q.correct[0]]) + '</p>') + '<p>' + esc(q.feedback) + '</p></div></div>';
    }).join('');
  }

  Screens.report = function (stage) {
    var s = App.State.get(), r = App.evaluate();
    workspace.classList.add('is-full');
    setTitle('My Journal Report', '');
    var face = { L1LS01: 'mina', L1LS02: 'ayaan', L1LS03: 'sameera', L1LS05: 'dave', L1LS06: 'neel', L1LS04: 'ira', L1LS07: 'akash', L1LS08: 'kim' };
    stage.innerHTML = '<div class="report-scr">' +
      '<div class="rep-hero"><div class="rep-crest rep-crest--' + r.bandObj.band.toLowerCase() + '"><b>' + r.totalRankPoints + '</b><span>of ' + r.maxRankPoints + '</span><small>Rank Points</small></div>' +
        '<p class="rep-band">' + esc(r.bandObj.band) + ' band</p><h2 class="rep-title">' + esc(r.bandObj.title) + '</h2>' +
        '<p class="rep-sub">18 of 18 activities completed</p><p class="rep-sub">' + r.totalCorrect + ' of ' + r.totalQuestions + ' correct · ' + r.percent + '% · ' + Math.round(r.durationSec / 60) + ' min</p>' +
        '<div class="rep-badges">' + [1, 2, 3].map(function (n) { return App.badgeSvg(n, s.badges.indexOf(n) > -1, 54); }).join('') + '</div></div>' +
      '<div class="rep-panel"><h3>Skills explored</h3>' + r.byIlm.map(function (b) {
        var c = App.CHARS[face[b.code]];
        return '<div class="rep-row">' + img(c.img, c.name, 'rep-row__face') + '<div class="rep-row__t"><b>' + esc(b.name) + '</b><span class="bar"><i style="width:' + (b.maxRankPoints ? b.rankPoints / b.maxRankPoints * 100 : 0) + '%"></i></span></div><span class="rep-row__n">' + b.rankPoints + '/' + b.maxRankPoints + '</span></div>';
      }).join('') + '</div>' +
      '<div class="rep-panel rep-panel--sm"><h3>Thinking levels</h3>' + Object.keys(r.byThinking).map(function (k) {
        var t = r.byThinking[k];
        return '<div class="rep-tl"><span>' + esc(t.label) + '</span><span class="bar"><i style="width:' + (t.maxRankPoints ? t.rankPoints / t.maxRankPoints * 100 : 0) + '%"></i></span><b>' + t.correct + '/' + t.total + '</b></div>';
      }).join('') + '<div class="rep-actions"><p class="rep-mode">Result sent · mode: ' + App.LMS.mode() + '</p><button type="button" class="btn btn--primary btn--sm" id="btnReview">Review my answers</button><button type="button" class="btn btn--ghost btn--sm" id="btnPayload">View result data</button></div></div>' +
      '</div>';
    $('btnPayload').addEventListener('click', function () { $('payloadView').textContent = JSON.stringify(r.payload, null, 2); openModal('modalPayload'); });
    $('btnReview').addEventListener('click', function () { $('reviewView').innerHTML = reviewHtml(); openModal('modalReview'); });
    App.Voice.say('report', App.DIALOGUE.report.lines[0], 'teacher');
    /* with an LMS connected the attempt is final; on its own the game can be replayed */
    return { cta: function () { return App.LMS.mode() === 'standalone' ? { label: 'Play Again', restart: true } : null; } };
  };

  /* ---------------- navigation ---------------- */
  var Nav = {
    go: function (d) {
      var s = App.State.get();
      s.step = Math.max(0, Math.min(App.FLOW.length - 1, s.step + d));
      line = 0; this.mount();
    },
    mount: function () {
      var s = App.State.get(), step = App.FLOW[s.step];
      App.Voice.stop();
      appEl.setAttribute('data-zone', step.zone || '');
      host.innerHTML = ''; $('listenBar').hidden = true;
      setTask('');
      var stage = App.el('section', 'stage stage--' + step.type + (App.reduced() ? '' : ' stage-enter'));
      host.appendChild(stage);
      view = Screens[step.type](stage, step) || {};
      renderProgress(step);
      this.refresh();
      App.State.save();
    },
    refresh: function () {
      var c = view && view.cta ? view.cta() : null;
      btnNext.hidden = !c;
      if (c) {
        btnNextLabel.textContent = c.label;
        btnNext.disabled = c.enabled === false;
        btnNext.classList.toggle('is-ready', c.enabled !== false);
      }
      $('btnRestart').hidden = App.State.get().submitted && App.LMS.mode() !== 'standalone';
      renderBadges();
    },
    next: function () {
      var c = view && view.cta ? view.cta() : null;
      if (!c || c.enabled === false) return;
      if (c.restart) { restartAll(); return; }
      if (c.act && !c.go) { App.Sound.play('tap'); c.act(); return; }
      if (c.resume) { var st = App.State.get(), at = st.resumeAt; delete st.resumeAt; App.Sound.play('whoosh'); this.go(at - st.step); return; }
      if (this._locking) return;
      if (c.lock) {
        App.State.lock(c.lock); App.Sound.play('lock'); App.Voice.stop();
        if (view.onLock) {
          var self = this; this._locking = true; btnNext.disabled = true; btnNext.classList.remove('is-ready'); view.onLock();
          this._timer = setTimeout(function () { self._locking = false; self.go(+1); }, App.reduced() ? 900 : 1700);
          return;
        }
      }
      else App.Sound.play('whoosh');
      if (c.submit) {
        var s = App.State.get(); s.submittedAt = new Date().toISOString(); s.submitted = true;
        App.LMS.submit(App.evaluate());
      }
      this.go(+1);
    }
  };
  App.Nav = Nav;

  function restartAll() {
    App.Voice.stop(); clearTimeout(Nav._timer); Nav._locking = false;
    App.State.resetAll();
    Nav.mount(); renderBadges(); paintSound();
  }

  /* ---------------- header tools ---------------- */
  function paintSound() {
    var m = App.State.get().muted, b = $('btnSound');
    b.classList.toggle('is-muted', m); b.setAttribute('aria-pressed', m ? 'true' : 'false');
    b.setAttribute('aria-label', m ? 'Turn sound on' : 'Mute sound'); b.setAttribute('data-tip', m ? 'Sound off' : 'Sound on');
  }
  function openModal(id) { var m = $(id); m.hidden = false; App.pop(m.firstElementChild); m.querySelector('button').focus(); }
  function closeModals() { document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; }); }

  var restartArmed = false, restartTimer = null;
  function initTools() {
    $('btnSound').addEventListener('click', function () { var s = App.State.get(); s.muted = !s.muted; App.State.save(); if (s.muted) App.Voice.hush(); App.BGM.sync(); paintSound(); App.Sound.play('tap'); });
    $('btnHelp').addEventListener('click', function () { openModal('modalHelp'); });
    $('btnRestart').addEventListener('click', function () {
      var b = $('btnRestart');
      if (!restartArmed) {
        restartArmed = true; b.classList.add('is-armed'); b.setAttribute('data-tip', 'Click again to start over'); showTip(b);
        restartTimer = setTimeout(function () { restartArmed = false; b.classList.remove('is-armed'); b.setAttribute('data-tip', 'Start over'); hideTip(); }, 3000);
        return;
      }
      clearTimeout(restartTimer); restartArmed = false; b.classList.remove('is-armed'); b.setAttribute('data-tip', 'Start over'); hideTip();
      restartAll();
    });
    document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeModals); });
    $('btnCopy').addEventListener('click', function () { try { navigator.clipboard.writeText($('payloadView').textContent); $('btnCopy').textContent = 'Copied!'; } catch (e) { /* ignore */ } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModals(); });
    paintSound();
  }

  /* tooltips for icon buttons (same behaviour as the sample) */
  var tipEl;
  function showTip(t) {
    tipEl.textContent = t.getAttribute('data-tip'); tipEl.classList.add('is-show');
    var r = t.getBoundingClientRect(), tw = tipEl.offsetWidth;
    tipEl.style.left = Math.max(6, Math.min(innerWidth - tw - 6, r.left + r.width / 2 - tw / 2)) + 'px';
    tipEl.style.top = (r.bottom + 8) + 'px';
  }
  function hideTip() { tipEl.classList.remove('is-show'); }
  function initTips() {
    tipEl = $('tooltip');
    document.addEventListener('pointerover', function (e) { var t = e.target.closest && e.target.closest('[data-tip]'); if (t && e.pointerType === 'mouse') showTip(t); });
    document.addEventListener('pointerout', function (e) { var t = e.target.closest && e.target.closest('[data-tip]'); if (t) hideTip(); });
  }

  /* ---------------- boot ---------------- */
  function logoIntro(done) {
    var target = document.querySelector('.topbar__logo');
    if (App.reduced()) { done(); return; }
    var splash = App.el('div', 'splash'), logo = App.el('img', 'splash__logo');
    logo.src = target.getAttribute('src'); logo.alt = '';
    splash.appendChild(logo); document.body.appendChild(splash);
    appEl.classList.add('is-booting'); target.style.visibility = 'hidden';
    var finished = false;
    function finish() { if (finished) return; finished = true; splash.remove(); appEl.classList.remove('is-booting'); target.style.visibility = ''; done(); }
    function start() {
      var tr = target.getBoundingClientRect(), lr = logo.getBoundingClientRect();
      var dx = (tr.left + tr.width / 2) - (lr.left + lr.width / 2), dy = (tr.top + tr.height / 2) - (lr.top + lr.height / 2), sc = tr.height / lr.height;
      logo.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: 'scale(1)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 1 }],
        { duration: 2000, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).onfinish = finish;
      splash.animate([{ backgroundColor: 'rgba(255,255,255,1)' }, { backgroundColor: 'rgba(255,255,255,1)', offset: .55 }, { backgroundColor: 'rgba(255,255,255,0)' }], { duration: 2000, fill: 'forwards' });
      setTimeout(finish, 2600);
    }
    if (logo.complete) start(); else { logo.onload = start; logo.onerror = finish; }
  }

  function boot() {
    host = $('stageHost'); titleEl = $('stageTitle'); kickerEl = $('stageKicker'); taskEl = $('taskText');
    btnNext = $('btnNext'); btnNextLabel = $('btnNextLabel'); workspace = $('workspace'); appEl = $('app');
    App.fit(); window.addEventListener('resize', App.fit);
    document.addEventListener('dragstart', function (e) { e.preventDefault(); });
    App.LMS.init();
    App.State.restore();
    window.addEventListener('pagehide', function () { App.State.save(); App.LMS.close(); });
    btnNext.addEventListener('click', function () { if (btnNext._busy) return; btnNext._busy = true; setTimeout(function () { btnNext._busy = false; }, 350); Nav.next(); });
    initTools(); initTips();
    App.BGM.start();
    logoIntro(function () { Nav.mount(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
