/* ==========================================================
   missions.js - the 18 activities of One Good School Day.
   Every question is a task with picture choices. Two moves:
     place - drag (or tap) ONE of three picture pieces into a spot
     carry - drag (or tap) ONE helper object onto one of three pictures
   Each activity has its own setting, object and layout skin.
   Option wording is shown word for word. Nothing here shows whether
   a choice is right.
   Pictures: Assets/Images/Objects/qNN_1..3.jpg (options, sheet order)
   and qNN_s.jpg (the story moment).
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, esc = App.esc, img = App.img, M = App.Missions = [];
  function one(api) { var a = api.get(); return Array.isArray(a) && a.length ? a[0] : null; }
  function svg(d) { return '<svg viewBox="0 0 48 48" aria-hidden="true">' + d + '</svg>'; }

  /* the helper objects and spot symbols, drawn in code */
  var ART = {
    magnifier: svg('<circle cx="20" cy="20" r="13" fill="#cfeaff" stroke="#410099" stroke-width="5"/><path d="M30 30l12 12" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>'),
    token: svg('<circle cx="24" cy="24" r="21" fill="#f6a800" stroke="#fff" stroke-width="4"/><path d="M29 36c-4 6-12 3-10-3 1-5-4-6-4-12a10 10 0 0 1 20 0c0 7-6 7-6 15z" fill="#fff"/>'),
    spotlight: svg('<path d="M14 6h20l-4 12H18z" fill="#410099"/><path d="M18 18L6 44h36L30 18z" fill="#ffd23f" opacity=".85"/>'),
    question: svg('<circle cx="24" cy="24" r="21" fill="#410099" stroke="#fff" stroke-width="4"/><path d="M17 19c0-9 15-9 15-1 0 6-8 5-8 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="37" r="3" fill="#fff"/>'),
    ball: svg('<circle cx="24" cy="24" r="21" fill="#fff" stroke="#231f20" stroke-width="3"/><path d="M24 15l9 7-3 10H18l-3-10z" fill="#231f20"/><path d="M24 15V3M33 22l11-4M30 32l7 10M18 32l-7 10M15 22L4 18" stroke="#231f20" stroke-width="2.5"/>'),
    key: svg('<circle cx="15" cy="24" r="10" fill="none" stroke="#e09a00" stroke-width="7"/><path d="M24 24h20M36 24v10M43 24v8" stroke="#e09a00" stroke-width="6" stroke-linecap="round"/>'),
    pin: svg('<path d="M15 6h18l-3 14 7 8H11l7-8z" fill="#e0603a" stroke="#fff" stroke-width="2.5"/><path d="M24 28v16" stroke="#6b6b6b" stroke-width="4" stroke-linecap="round"/>')
  };

  function paint(play, html) {
    var f = document.activeElement, key = null;
    if (f && play.contains(f)) {
      ['data-drag', 'data-drop'].some(function (k) {
        if (!f.hasAttribute(k)) return false;
        key = '[' + k + '="' + f.getAttribute(k) + '"]'; return true;
      });
    }
    play.innerHTML = html;
    if (key) { var n = play.querySelector(key); if (n) n.focus({ preventScroll: true }); }
  }
  function pid(n) { return 'q' + (n < 9 ? '0' : '') + (n + 1); }
  function pic(n, which, cls) { return img('Objects/' + pid(n) + '_' + which + '.jpg', '', cls); }
  function photo(n, caption) { return '<figure class="photo">' + pic(n, 's') + '<figcaption>' + esc(caption) + '</figcaption></figure>'; }

  /* ONE of three pictures goes into the spot */
  function place(n, cfg) {
    return function (play, q, api) {
      var order = App.order(q, q.options.length);
      function render() {
        var sel = one(api);
        paint(play, '<div class="m act act--place act--' + cfg.skin + '">' +
          '<div class="stage-l">' + photo(n, cfg.moment) + '</div>' +
          '<div class="spot' + (sel != null ? ' is-full' : '') + '" data-drop="target" role="group" aria-label="' + esc(cfg.spot) + '"><b class="spot__h">' + esc(cfg.spot) + '</b>' +
            (cfg.meter ? '<span class="battery' + (sel != null ? ' is-on' : '') + '"><i></i><i></i><i></i><i></i></span>' : '') +
            '<div class="spot__slot">' + (sel != null ? '<div class="spot__got is-new">' + pic(n, sel + 1) + '<span>' + esc(q.options[sel]) + '</span></div>' : '<em>' + esc(cfg.empty) + '</em>') + '</div></div>' +
          '<div class="pieces">' + order.map(function (oi) {
            return '<button type="button" class="piece' + (sel === oi ? ' is-picked' : '') + '" data-drag="' + oi + '" aria-pressed="' + (sel === oi) + '">' + pic(n, oi + 1) + '<span>' + esc(q.options[oi]) + '</span></button>';
          }).join('') + '</div></div>');
      }
      function choose(id) { App.Sound.play('place'); api.set([+id]); render(); }
      App.DnD(play, { onTapItem: function (id) { choose(id); return true; }, onDrop: choose });
      render();
    };
  }

  /* ONE helper object goes onto one of three pictures */
  function carry(n, cfg) {
    return function (play, q, api) {
      var order = App.order(q, q.options.length);
      var art = cfg.kid ? img('Characters/' + cfg.kid + '.png', '') : ART[cfg.art];
      var token = '<button type="button" class="helper' + (cfg.kid ? ' helper--kid' : '') + '" data-drag="it" data-solo aria-label="' + esc(cfg.name) + '">' + art + '</button>';
      function render() {
        var sel = one(api);
        paint(play, '<div class="m act act--carry act--' + cfg.skin + '">' +
          '<div class="stage-l">' + photo(n, cfg.moment) +
            '<div class="perch" data-drop="home">' + (sel == null ? token + '<small>' + esc(cfg.hint) + '</small>' : '<small>You can still move it.</small>') + '</div></div>' +
          '<div class="stations">' + order.map(function (oi) {
            return '<div class="station' + (sel === oi ? ' is-on' : '') + '" data-drop="' + oi + '" tabindex="0" role="button" aria-pressed="' + (sel === oi) + '" aria-label="' + esc(q.options[oi]) + '">' +
              '<span class="station__pic">' + pic(n, oi + 1) + '</span><span class="station__seat">' + (sel === oi ? token : '') + '</span><p>' + esc(q.options[oi]) + '</p></div>';
          }).join('') + '</div></div>');
      }
      function put(z) { App.Sound.play('place'); api.set(z === 'home' ? undefined : [+z]); render(); }
      App.DnD(play, { onDrop: function (id, z) { put(z); }, onTapZone: function (z) { if (z !== 'home') put(z); } });
      render();
    };
  }

  /* ======================= MORNING ======================= */
  M[0] = place(0, { skin: 'journal', moment: 'Art class', spot: 'Mina’s journal', empty: 'Put a thought here' });
  M[1] = carry(1, { skin: 'corners', moment: 'The crayon rolls away', kid: 'mina', name: 'Mina', hint: 'Drag Mina, or tap a corner' });
  M[2] = place(2, { skin: 'energy', moment: 'Game time', spot: 'Energy battery', empty: 'Plug a habit here', meter: true });
  M[3] = place(3, { skin: 'bag', moment: 'On the playground', spot: 'Ayaan’s bag', empty: 'Pack a kit here' });
  M[4] = carry(4, { skin: 'signs', moment: 'Dance or homework?', art: 'magnifier', name: 'Magnifying glass', hint: 'Drag the glass, or tap a sign' });
  M[5] = place(5, { skin: 'planner', moment: 'After school', spot: 'Sameera’s planner', empty: 'Stick a plan here' });
  /* ======================= RECESS ======================= */
  M[6] = place(6, { skin: 'circle', moment: 'After the match', spot: 'Team circle', empty: 'Drop a plan in' });
  M[7] = carry(7, { skin: 'tokens', moment: 'Dave has something to say', art: 'token', name: 'Listening token', hint: 'Drag the token, or tap an action' });
  M[8] = place(8, { skin: 'restart', moment: 'Before we play again', spot: 'Restart board', empty: 'Slide a strip in' });
  M[9] = carry(9, { skin: 'light', moment: 'The match plan', art: 'spotlight', name: 'Spotlight', hint: 'Drag the light, or tap a picture' });
  M[10] = carry(10, { skin: 'timeline', moment: 'Neel missed a part', art: 'question', name: 'Question token', hint: 'Drag the token, or tap a moment' });
  M[11] = carry(11, { skin: 'pitch', moment: '“I’m fine,” says Kabir', art: 'ball', name: 'Football', hint: 'Drag the ball, or tap a picture' });
  /* ======================= AFTERNOON ======================= */
  M[12] = place(12, { skin: 'support', moment: 'The torn drawing', spot: 'Support space', empty: 'Bring a response here' });
  M[13] = place(13, { skin: 'comic', moment: 'Ira sits beside Rahul', spot: 'Ira’s thought panel', empty: 'Fit a tile here' });
  M[14] = carry(14, { skin: 'stones', moment: 'At the shelf', kid: 'akash', name: 'Akash', hint: 'Drag Akash, or tap a stone' });
  M[15] = carry(15, { skin: 'chests', moment: 'Akash feels uneasy', art: 'key', name: 'Golden key', hint: 'Drag the key, or tap a chest' });
  M[16] = carry(16, { skin: 'board', moment: 'Who does what?', art: 'pin', name: 'Push pin', hint: 'Drag the pin, or tap a plan' });
  M[17] = place(17, { skin: 'poster', moment: 'The poster is done!', spot: 'Poster caption', empty: 'Tape a caption here' });
})();
