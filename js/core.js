/* ==========================================================
   core.js – helpers, state, scoring, LMS adapter, sound,
   voice-over, drag & drop, stage scaling.
   Scoring and payload logic come from the Level 2 package
   (evaluateAssessment), with match-pairs fixed to accept any number of pairs.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App = window.App || {};
  App.IMG = 'Assets/Images/';

  /* ---------- tiny DOM helpers ---------- */
  App.el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  App.esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var ICONS = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    star: '<path class="fill" d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4 3.5v4.8h4.8"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-1V4a1.5 1.5 0 0 1 3 0v7m0-.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-3 0-4.5-1.6-6-4l-2-3.5a1.5 1.5 0 0 1 2.6-1.5L8 13"/>',
    swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>'
  };
  App.icon = function (name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  };
  /* image with a graceful fallback block if an asset is missing */
  App.img = function (src, alt, cls) {
    return '<img class="' + (cls || '') + '" src="' + App.IMG + src + '" alt="' + App.esc(alt || '') + '" draggable="false" onerror="this.classList.add(\'is-missing\')">';
  };

  /* ---------- seeded shuffle (same approach as the original) ---------- */
  function hashSeed(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function mulberry32(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  App.order = function (q, n) {
    var idx = []; for (var i = 0; i < n; i++) idx.push(i);
    if (q.lockOptionOrder) return idx;
    var s = App.State.get();
    var rng = mulberry32(hashSeed(s.learnerId + ':' + s.attemptId + ':' + window.CONTENT.eosId + ':' + q.qid)());
    for (var j = idx.length - 1; j > 0; j--) { var k = Math.floor(rng() * (j + 1)); var t = idx[j]; idx[j] = idx[k]; idx[k] = t; }
    return idx;
  };

  /* ---------- state ---------- */
  var listeners = [];
  function fresh(muted) {
    return {
      learnerId: 'LEARNER_L1_DEMO', attemptId: uuid(), startedAt: new Date().toISOString(), submittedAt: null,
      step: 0, answers: {}, locked: {}, badges: [], submitted: false, muted: !!muted
    };
  }
  var state = fresh(false);
  App.State = {
    get: function () { return state; },
    save: function () { App.Save.write(); },
    /* put a saved attempt back; the learner starts on the title screen and continues from resumeAt */
    restore: function () {
      var d = App.Save.read();
      if (!d) return;
      var s = fresh(d.muted);
      ['learnerId', 'attemptId', 'startedAt', 'submittedAt', 'answers', 'locked', 'badges', 'submitted'].forEach(function (k) { if (d[k] != null) s[k] = d[k]; });
      var at = Math.max(0, Math.min(App.FLOW.length - 1, d.step | 0)), f = App.FLOW[at];
      /* closed between locking an answer and the next screen */
      if (f.type === 'mission' && s.locked[window.CONTENT.questions[f.q].qid]) at++;
      s.resumeAt = at;
      state = s;
    },
    answer: function (qid) { return state.answers[qid]; },
    setAnswer: function (qid, val) { if (state.locked[qid]) return; state.answers[qid] = val; App.Save.write(); listeners.forEach(function (f) { f(); }); },
    lock: function (qid) { state.locked[qid] = true; App.Save.write(); },
    onChange: function (f) { listeners.push(f); },
    resetAll: function () { state = fresh(state.muted); }
  };

  /* ---------- save and resume ----------
     Inside an LMS: cmi.suspend_data (the LMS keeps one per learner).
     On its own: this browser's localStorage. */
  App.Save = (function () {
    function key() { return 'ulipsu.eos.' + window.CONTENT.packageId; }
    function data() {
      var s = state;
      return { v: 2, pkg: window.CONTENT.packageId, step: s.resumeAt || s.step, learnerId: s.learnerId, attemptId: s.attemptId, startedAt: s.startedAt,
        submittedAt: s.submittedAt, answers: s.answers, locked: s.locked, badges: s.badges, submitted: s.submitted, muted: s.muted };
    }
    return {
      data: data,
      write: function () {
        if (App.LMS.mode() !== 'standalone') { App.LMS.suspend(data()); return; }
        try { localStorage.setItem(key(), JSON.stringify(data())); } catch (e) { /* storage blocked: play on without saving */ }
      },
      read: function () {
        try {
          var d = App.LMS.mode() !== 'standalone' ? App.LMS.resume() : JSON.parse(localStorage.getItem(key()));
          return d && d.v === 2 && d.pkg === window.CONTENT.packageId ? d : null;
        } catch (e) { return null; }
      }
    };
  })();

  /* response is complete enough to lock in (same rules as isQuestionValid) */
  App.isValid = function (q, a) {
    if (!Array.isArray(a)) return false;
    switch (q.type) {
      case 'mcq-single': return a.length === 1;
      case 'mcq-multiple': return a.length === (q.requiredCount || 2);
      case 'sequence': return a.length === q.options.length && a.every(function (v) { return typeof v === 'number'; });
      case 'match-pairs': return a.length === q.leftItems.length && a.every(function (v) { return typeof v === 'number'; });
      case 'drag-categories': return a.length === q.options.length && a.every(function (v) { return typeof v === 'number'; });
    }
    return false;
  };

  /* ---------- scoring: ported from evaluateAssessment() ---------- */
  App.evaluate = function () {
    var C = window.CONTENT, weights = C.scoringConfig.weightsByThinkingLevel;
    var totalCorrect = 0, totalRankPoints = 0, items = [];
    var byThinking = {
      'Recall/Understand': { label: 'Recall & Understand', correct: 0, total: 0, rankPoints: 0, maxRankPoints: 0 },
      'Application': { label: 'Application', correct: 0, total: 0, rankPoints: 0, maxRankPoints: 0 },
      'HOTS': { label: 'Higher-Order Thinking (HOTS)', correct: 0, total: 0, rankPoints: 0, maxRankPoints: 0 }
    };
    var byIlmMap = {}, byLoMap = {};
    C.ilms.forEach(function (ilm) { byIlmMap[ilm.code] = { code: ilm.code, name: ilm.name, correct: 0, total: 0, rankPoints: 0, maxRankPoints: 0 }; });

    C.questions.forEach(function (q) {
      var weight = weights[q.thinkingLevel] || 0, raw = state.answers[q.qid], ok = false, resp = null;
      var ans = Array.isArray(raw) ? raw : [];
      if (q.type === 'mcq-single') {
        ok = ans.length === 1 && ans[0] === q.correct[0];
        resp = ans.length ? String.fromCharCode(65 + ans[0]) : null;
      } else if (q.type === 'mcq-multiple') {
        var sa = ans.slice().sort(), sk = q.correct.slice().sort();
        ok = sa.length === sk.length && sa.every(function (v, i) { return v === sk[i]; });
        resp = ans.map(function (i) { return String.fromCharCode(65 + i); });
      } else if (q.type === 'sequence') {
        ok = ans.length === q.correct.length && ans.every(function (v, i) { return v === q.correct[i]; });
        resp = ans.map(function (i) { return typeof i === 'number' ? String.fromCharCode(65 + i) : null; });
      } else if (q.type === 'match-pairs') {
        var slots = q.leftItems.map(function (_, i) { return typeof ans[i] === 'number' ? ans[i] : null; });
        ok = q.correct.length === slots.length && q.correct.every(function (e, i) { return slots[i] === e; });
        resp = {};
        q.leftItems.forEach(function (lbl, i) { resp[lbl] = typeof slots[i] === 'number' ? q.options[slots[i]] : null; });
      } else if (q.type === 'drag-categories') {
        var sl = ans.length === 4 ? ans : [null, null, null, null];
        var all = sl.every(function (v) { return typeof v === 'number'; });
        var exp = function (c) { return q.options.map(function (_, i) { return i; }).filter(function (i) { return q.correctCategories[i] === c; }).sort(); };
        var got = function (a, b) { return [sl[a], sl[b]].filter(function (v) { return typeof v === 'number'; }).sort(); };
        var e0 = exp(0), e1 = exp(1), g0 = got(0, 1), g1 = got(2, 3);
        ok = all && g0.length === e0.length && g0.every(function (v, i) { return v === e0[i]; }) && g1.length === e1.length && g1.every(function (v, i) { return v === e1[i]; });
        resp = {};
        resp[q.categories[0]] = [sl[0], sl[1]].map(function (i) { return typeof i === 'number' ? q.options[i] : null; });
        resp[q.categories[1]] = [sl[2], sl[3]].map(function (i) { return typeof i === 'number' ? q.options[i] : null; });
      }
      var earned = ok ? weight : 0;
      if (ok) totalCorrect++;
      totalRankPoints += earned;
      var t = byThinking[q.thinkingLevel];
      if (t) { t.total++; t.maxRankPoints += weight; if (ok) { t.correct++; t.rankPoints += earned; } }
      var b = byIlmMap[q.ilmCode];
      if (b) { b.total++; b.maxRankPoints += weight; if (ok) { b.correct++; b.rankPoints += earned; } }
      if (!byLoMap[q.lo]) byLoMap[q.lo] = { lo: q.lo, correct: 0, total: 0 };
      byLoMap[q.lo].total++; if (ok) byLoMap[q.lo].correct++;
      items.push({ qid: q.qid, lo: q.lo, bloom: q.bloom, thinkingLevel: q.thinkingLevel, difficulty: q.difficulty, type: q.type, response: resp, correct: ok, rankPoints: earned });
    });

    var percent = Math.round((totalRankPoints / C.scoringConfig.maxRankPoints) * 1000) / 10;
    var bands = C.scoringConfig.bands;
    var bandObj = bands.find(function (b) { return percent >= b.minPercent; }) || bands[bands.length - 1];
    var submittedAt = state.submittedAt || new Date().toISOString();
    var durationSec = Math.max(1, Math.round((new Date(submittedAt) - new Date(state.startedAt)) / 1000));
    var payload = {
      schema: 'ulipsu.eos-result.v1', eosId: C.eosId, packageId: C.packageId, level: C.level, theme: C.theme, version: C.version,
      attemptId: state.attemptId, startedAt: state.startedAt, submittedAt: submittedAt, durationSec: durationSec,
      score: { correct: totalCorrect, total: C.questions.length, rankPoints: totalRankPoints, maxRankPoints: C.scoringConfig.maxRankPoints, percent: percent },
      completion: 'completed', items: items, byLo: Object.values(byLoMap),
      byBloom: Object.keys(byThinking).map(function (k) { var x = byThinking[k]; return { thinkingLevel: k, correct: x.correct, total: x.total, rankPoints: x.rankPoints, maxRankPoints: x.maxRankPoints }; })
    };
    return { totalCorrect: totalCorrect, totalQuestions: C.questions.length, totalRankPoints: totalRankPoints, maxRankPoints: C.scoringConfig.maxRankPoints, percent: percent, durationSec: durationSec, bandObj: bandObj, byThinking: byThinking, byIlm: Object.values(byIlmMap), payload: payload };
  };

  /* ---------- LMS adapter (SCORM 1.2 / 2004 when present, else standalone) ---------- */
  App.LMS = (function () {
    var api = null, ver = 'standalone';
    function find(w) {
      for (var i = 0; w && i < 8; i++) {
        try {
          if (w.API_1484_11) { ver = 'scorm-2004'; return w.API_1484_11; }
          if (w.API) { ver = 'scorm-1.2'; return w.API; }
        } catch (e) { return null; }
        if (w.parent === w) break; w = w.parent;
      }
      return null;
    }
    function set(k, v) { if (ver === 'scorm-2004') api.SetValue(k, v); else api.LMSSetValue(k, v); }
    function commit() { if (ver === 'scorm-2004') api.Commit(''); else api.LMSCommit(''); }
    var result = null; /* kept in suspend_data beside the saved attempt once submitted */
    function pack(d) {
      var o = {}, k;
      for (k in result) o[k] = result[k];
      o.resume = d;
      return JSON.stringify(o);
    }
    return {
      suspend: function (d) {
        if (!api) return;
        try {
          if (!d.submitted) {
            result = null;
            set(ver === 'scorm-2004' ? 'cmi.completion_status' : 'cmi.core.lesson_status', 'incomplete');
          }
          /* "suspend" asks the LMS to hand suspend_data back on the next launch */
          set(ver === 'scorm-2004' ? 'cmi.exit' : 'cmi.core.exit', 'suspend');
          set('cmi.suspend_data', pack(d)); commit();
        } catch (e) { /* keep the learner moving even if the LMS call fails */ }
      },
      resume: function () {
        if (!api) return null;
        try {
          var raw = ver === 'scorm-2004' ? api.GetValue('cmi.suspend_data') : api.LMSGetValue('cmi.suspend_data');
          var o = JSON.parse(raw), d = o.resume;
          delete o.resume;
          result = d && d.submitted ? o : null;
          return d;
        } catch (e) { return null; }
      },
      close: function () {
        if (!api) return;
        try { commit(); if (ver === 'scorm-2004') api.Terminate(''); else api.LMSFinish(''); } catch (e) { /* ignore */ }
        api = null;
      },
      init: function () {
        api = find(window) || (window.opener ? find(window.opener) : null);
        try { if (api) ver === 'scorm-2004' ? api.Initialize('') : api.LMSInitialize(''); } catch (e) { api = null; ver = 'standalone'; }
        return ver;
      },
      mode: function () { return ver; },
      submit: function (r) {
        try {
          if (api && ver === 'scorm-2004') {
            api.SetValue('cmi.score.raw', String(r.totalRankPoints)); api.SetValue('cmi.score.min', '0'); api.SetValue('cmi.score.max', String(r.maxRankPoints));
            api.SetValue('cmi.score.scaled', String(Math.min(1, r.percent / 100))); api.SetValue('cmi.completion_status', 'completed');
            result = r.payload; api.SetValue('cmi.suspend_data', pack(App.Save.data())); api.Commit('');
          } else if (api) {
            api.LMSSetValue('cmi.core.score.raw', String(Math.round(r.percent))); api.LMSSetValue('cmi.core.score.min', '0'); api.LMSSetValue('cmi.core.score.max', '100');
            api.LMSSetValue('cmi.core.lesson_status', 'completed'); result = r.payload.score; api.LMSSetValue('cmi.suspend_data', pack(App.Save.data())); api.LMSCommit('');
          }
        } catch (e) { /* keep the learner moving even if the LMS call fails */ }
        if (window.console) console.info('[EOS result]', r.payload);
      }
    };
  })();

  /* ---------- sound effects (WebAudio, no files) ---------- */
  App.Sound = (function () {
    var ctx = null;
    function tone(f, d, type, vol, when) {
      if (state.muted) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        var t = ctx.currentTime + (when || 0), o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + 0.02);
      } catch (e) { /* audio not available */ }
    }
    return {
      play: function (k) {
        if (k === 'tap') tone(660, 0.08, 'triangle', 0.08);
        else if (k === 'place') { tone(523, 0.09, 'triangle', 0.1); tone(784, 0.12, 'triangle', 0.08, 0.06); }
        else if (k === 'shutter') { tone(1900, 0.03, 'square', 0.05); tone(950, 0.05, 'square', 0.05, 0.08); tone(784, 0.14, 'triangle', 0.07, 0.16); }
        else if (k === 'lock') { tone(392, 0.1, 'square', 0.05); tone(587, 0.16, 'triangle', 0.09, 0.07); }
        else if (k === 'badge') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.1, i * 0.11); });
        else if (k === 'whoosh') tone(300, 0.18, 'sawtooth', 0.03);
      }
    };
  })();

  /* ---------- background music (looped BGM.mp3) ---------- */
  App.BGM = (function () {
    var audio = null, unlocked = false, listening = false;
    function getAudio() {
      if (audio) return audio;
      audio = new Audio('BGM.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.25;
      return audio;
    }
    function bindUnlock() {
      if (unlocked || listening) return;
      listening = true;
      function onGesture() {
        listening = false;
        document.removeEventListener('pointerdown', onGesture, true);
        document.removeEventListener('keydown', onGesture, true);
        ensure();
      }
      document.addEventListener('pointerdown', onGesture, true);
      document.addEventListener('keydown', onGesture, true);
    }
    function ensure() {
      var a = getAudio();
      a.muted = state.muted;
      if (state.muted) return;
      if (!a.paused) { unlocked = true; return; }
      try {
        var p = a.play();
        if (p && typeof p.then === 'function') {
          p.then(function () { unlocked = true; }).catch(function () { bindUnlock(); });
        } else {
          unlocked = true;
        }
      } catch (e) { bindUnlock(); }
    }
    return {
      start: ensure,
      sync: function () {
        var a = getAudio();
        a.muted = state.muted;
        if (state.muted) { if (!a.paused) a.pause(); }
        else ensure();
      }
    };
  })();

  /* ---------- voice-over ----------
     say(clipId, text, charId, tracker): plays Assets/Audio/VO/<clipId>.mp3 when the id is listed in
     App.RECORDED; otherwise the browser's own voice reads the text. The text is always on screen. */
  App.Voice = (function () {
    var audio = new Audio(), pending = null, listening = false, synth = window.speechSynthesis || null;
    if (synth) synth.getVoices();
    function unlock() {
      listening = false;
      document.removeEventListener('pointerup', unlock, true); document.removeEventListener('keyup', unlock, true);
      var p = pending; pending = null; if (p && (p[3] || !state.muted)) say(p[0], p[1], p[2], p[3]);
    }
    function wait(a) {
      pending = a; if (listening) return; listening = true;
      document.addEventListener('pointerup', unlock, true); document.addEventListener('keyup', unlock, true);
    }
    function voiceFor(g) {
      var en = synth.getVoices().filter(function (v) { return /^en/i.test(v.lang); });
      var re = g === 'male' ? /(\bmale|david|mark|ravi|prabhat|guy|george|daniel|rishi)/i : /(female|heera|neerja|zira|aria|jenny|samantha|veena|susan|hazel)/i;
      var fit = en.filter(function (v) { return re.test(v.name); });
      return fit.filter(function (v) { return /IN$/i.test(v.lang); })[0] || fit[0] || en[0] || null;
    }
    function halt() { try { audio.pause(); } catch (e) { /* ignore */ } if (synth) synth.cancel(); }

    /* A tracked clip reports its progress (0 to 1) and its end, so a screen can wait for it.
       A recording uses its real length. The browser voice does not give a length, so it is
       estimated from the text and corrected while it speaks. Sound off, or no voice on the
       device: the same length is timed silently, so muting is never a shortcut. */
    var track = null, cps = 13.5, keep = null;
    function now() { return Date.now(); }
    function drop() { if (track) clearInterval(track.timer); track = null; }
    function finish(t) { if (!t || t !== track) return; drop(); t.cb.progress(1); t.cb.end(); }
    function started(t) { if (t && t === track && !t.t0) t.t0 = now(); }
    function silent(t) { if (!t || t !== track) return; t.silent = true; started(t); }
    function begin(cb, text, rate, clipId) {
      drop(); if (!cb) return null;
      var t = track = { cb: cb, est: (App.VO_SECONDS || {})[clipId] || Math.max(1.5, String(text || '').length / (cps * (rate || 1)) + 0.5), t0: 0, born: now(), heard: 0 };
      t.timer = setInterval(function () { tick(t); }, 100);
      cb.progress(0); return t;
    }
    function tick(t) {
      if (t !== track || t.blocked) return;
      if (!t.t0) { if (now() - t.born > 3000) silent(t); return; }
      var k = (now() - t.t0) / 1000 / t.est, p = k < 0.85 ? k : 0.85 + 0.13 * (1 - Math.exp((0.85 - k) / 0.3));
      if (t.clip && isFinite(audio.duration) && audio.duration > 0 && !t.silent) p = audio.currentTime / audio.duration;
      t.cb.progress(Math.min(0.98, Math.max(p, t.heard * 0.98)));
      /* silent timing is over, or the device never told us that the voice ended */
      if ((t.silent && k >= 1) || (!t.clip && k > 2.5) || (t.clip && now() - t.t0 > 120000)) finish(t);
    }

    function say(id, text, who, cb) {
      halt(); pending = null;
      var c = App.CHARS[who] || App.CHARS.coordinator, t = begin(cb, text, c.rate, id);
      function block() { if (t) { t.blocked = true; if (cb.blocked) cb.blocked(); } wait([id, text, who, cb]); }
      if (state.muted) { silent(t); return; }
      if ((App.RECORDED || []).indexOf(id) > -1) {
        if (t) t.clip = true;
        audio.onplaying = function () { started(t); };
        audio.onended = function () { finish(t); };
        audio.onerror = function () { if (t) { t.clip = false; silent(t); } };
        audio.src = 'Assets/Audio/VO/' + id + '.mp3?v=3';
        var p = audio.play();
        if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') block(); });
        return;
      }
      if (!synth || !text) { silent(t); return; }
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) { block(); return; }
      var u = new SpeechSynthesisUtterance(String(text).replace(/_+/g, ' blank '));
      var v = voiceFor(c.gender); if (v) { u.voice = v; u.lang = v.lang; }
      u.pitch = c.pitch; u.rate = c.rate;
      if (t) {
        u.onstart = function () { started(t); };
        u.onboundary = function (e) { if (t === track && u.text.length) t.heard = Math.max(t.heard, e.charIndex / u.text.length); };
        u.onend = function () {
          if (t !== track || t.silent) return;
          var sec = (now() - t.t0) / 1000;
          if (t.t0 && sec > 1) cps = Math.max(7, Math.min(22, u.text.length / sec / c.rate)); // learn this voice's speed
          finish(t);
        };
        u.onerror = function () { silent(t); }; // cut off from outside: finish the remaining time silently
      }
      keep = u; // some browsers lose the end event if nothing holds the utterance
      synth.speak(u);
    }
    return {
      say: say,
      stop: function () { pending = null; drop(); halt(); },
      /* sound switched off while a tracked clip plays: finish its time silently */
      hush: function () { var t = track; pending = null; if (t) { t.blocked = false; silent(t); } halt(); }
    };
  })();

  /* ---------- drag & drop + tap-to-place (mouse, touch, keyboard) ----------
     items: elements with data-drag="<id>"; zones: elements with data-drop="<id>".
     opts.onDrop(itemId, zoneId) is called for both a drag and a tap→tap. */
  /* The drag copy lives outside the activity, so styles that depend on its parents
     would be lost. Copy the finished look of the original (and everything in it). */
  function copyLook(from, to) {
    var cs = getComputedStyle(from), i, p;
    for (i = 0; i < cs.length; i++) { p = cs[i]; if (p.indexOf('--') !== 0) to.style.setProperty(p, cs.getPropertyValue(p)); }
    to.style.animation = 'none'; to.style.transition = 'none'; to.style.pointerEvents = 'none';
    for (i = 0; i < from.children.length; i++) copyLook(from.children[i], to.children[i]);
  }
  App.DnD = function (root, opts) {
    var armed = null, drag = null;
    /* drop zones work from the keyboard too */
    root.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-drop]')) { e.preventDefault(); e.target.click(); }
    });
    function clearArm() { if (armed) armed.classList.remove('is-armed'); armed = null; root.classList.remove('is-targeting'); }
    function zoneAt(x, y) {
      var e = document.elementFromPoint(x, y);
      return e && e.closest ? e.closest('[data-drop]') : null;
    }
    root.addEventListener('pointerdown', function (e) {
      var it = e.target.closest('[data-drag]');
      if (!it || !root.contains(it) || it.disabled) return;
      drag = { el: it, x: e.clientX, y: e.clientY, moved: false, ghost: null, over: null, id: e.pointerId };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 7) return;
      if (!drag.moved) {
        drag.moved = true; clearArm();
        var r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true);
        copyLook(drag.el, g);
        ['position', 'z-index', 'box-shadow', 'margin', 'inset', 'left', 'top', 'right', 'bottom', 'transform-origin', 'opacity'].forEach(function (p) { g.style.removeProperty(p); });
        g.classList.add('drag-ghost'); g.removeAttribute('data-drag');
        g.style.width = drag.el.offsetWidth + 'px'; g.style.height = drag.el.offsetHeight + 'px';
        g.style.transform = 'scale(' + App.scale + ')';
        drag.ox = drag.x - r.left; drag.oy = drag.y - r.top;
        document.body.appendChild(g); drag.ghost = g;
        drag.el.classList.add('is-dragging'); root.classList.add('is-targeting');
      }
      drag.ghost.style.left = (e.clientX - drag.ox) + 'px';
      drag.ghost.style.top = (e.clientY - drag.oy) + 'px';
      drag.ghost.style.display = 'none';
      var z = zoneAt(e.clientX, e.clientY);
      drag.ghost.style.display = '';
      if (z !== drag.over) { if (drag.over) drag.over.classList.remove('is-over'); drag.over = z && root.contains(z) ? z : null; if (drag.over) drag.over.classList.add('is-over'); }
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (!d.moved) return; // a tap: handled by click
      d.el.classList.remove('is-dragging'); root.classList.remove('is-targeting');
      if (d.ghost) d.ghost.remove();
      if (d.over) { d.over.classList.remove('is-over'); if (e.type === 'pointerup') opts.onDrop(d.el.getAttribute('data-drag'), d.over.getAttribute('data-drop')); }
      d.el._skipClick = true; setTimeout(function () { d.el._skipClick = false; }, 50);
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    root.addEventListener('click', function (e) {
      var it = e.target.closest('[data-drag]');
      if (it && root.contains(it)) {
        if (it._skipClick) return;
        /* an armed item tapped onto a filled place goes into that place */
        var inZone = it.closest('[data-drop]');
        if (armed && armed !== it && inZone && !it.hasAttribute('data-solo')) { var aid = armed.getAttribute('data-drag'); clearArm(); opts.onDrop(aid, inZone.getAttribute('data-drop')); return; }
        if (opts.onTapItem && opts.onTapItem(it.getAttribute('data-drag'), it)) { clearArm(); return; }
        if (armed === it) { clearArm(); return; }
        clearArm(); armed = it; it.classList.add('is-armed'); root.classList.add('is-targeting'); App.Sound.play('tap');
        if (opts.onArm) opts.onArm(it.getAttribute('data-drag'));
        return;
      }
      var z = e.target.closest('[data-drop]');
      if (z && root.contains(z)) {
        if (armed) { var id = armed.getAttribute('data-drag'); clearArm(); opts.onDrop(id, z.getAttribute('data-drop')); }
        else if (opts.onTapZone) opts.onTapZone(z.getAttribute('data-drop'));
      }
    });
    return { armedId: function () { return armed ? armed.getAttribute('data-drag') : null; } };
  };

  /* ---------- scale the 1280x720 stage to the window ---------- */
  App.scale = 1;
  App.fit = function () {
    var W = 1280, H = 720, vw = window.innerWidth, vh = window.innerHeight, sc = Math.min(vw / W, vh / H);
    App.scale = sc;
    document.getElementById('app').style.transform = 'translate(' + (-W * sc / 2) + 'px,' + (-H * sc / 2) + 'px) scale(' + sc + ')';
    document.getElementById('rotateMsg').classList.toggle('is-show', vh > vw && vw < 700);
  };

  App.reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  App.pop = function (el) { if (!el || App.reduced()) return; el.classList.remove('pop-in'); void el.offsetWidth; el.classList.add('pop-in'); };
  App.confetti = function (host, n) {
    if (App.reduced()) return;
    var cols = ['#f6a800', '#410099', '#1f9d8b', '#e0603a', '#8a3fc4', '#ffd23f'];
    for (var i = 0; i < (n || 60); i++) {
      var c = App.el('i', 'confetti');
      c.style.left = Math.random() * 100 + '%'; c.style.background = cols[i % cols.length];
      c.style.animationDelay = (Math.random() * 0.8) + 's'; c.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
      c.style.width = (6 + Math.random() * 8) + 'px'; c.style.height = (10 + Math.random() * 8) + 'px';
      host.appendChild(c);
    }
    setTimeout(function () { host.querySelectorAll('.confetti').forEach(function (c) { c.remove(); }); }, 4000);
  };
})();
