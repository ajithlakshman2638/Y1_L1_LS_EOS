/* ==========================================================
   story.js - One Good School Day.
   Characters, milestones, activities, dialogue and screen flow.
   Dialogue never reveals or hints at answers.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App;

  App.CHARS = {
    teacher: { name: 'Teacher', voice: 'teacher', gender: 'female', pitch: 1.0, rate: 0.92 },
    mina: { name: 'Mina', voice: 'kid', gender: 'female', pitch: 1.3, rate: 0.95 },
    ayaan: { name: 'Ayaan', voice: 'boy', gender: 'male', pitch: 1.2, rate: 0.96 },
    sameera: { name: 'Sameera', voice: 'kid', gender: 'female', pitch: 1.25, rate: 0.95 },
    dave: { name: 'Dave', voice: 'boy', gender: 'male', pitch: 1.2, rate: 0.97 },
    ali: { name: 'Ali', voice: 'boy', gender: 'male', pitch: 1.15, rate: 0.97 },
    neel: { name: 'Neel', voice: 'boy', gender: 'male', pitch: 1.2, rate: 0.95 },
    kabir: { name: 'Kabir', voice: 'boy', gender: 'male', pitch: 1.1, rate: 0.97 },
    ira: { name: 'Ira', voice: 'kid', gender: 'female', pitch: 1.25, rate: 0.93 },
    rahul: { name: 'Rahul', voice: 'boy', gender: 'male', pitch: 1.2, rate: 0.95 },
    akash: { name: 'Akash', voice: 'boy', gender: 'male', pitch: 1.2, rate: 0.95 },
    ian: { name: 'Ian', voice: 'boy', gender: 'male', pitch: 1.15, rate: 0.97 },
    kim: { name: 'Kim', voice: 'kid', gender: 'female', pitch: 1.25, rate: 0.95 }
  };
  Object.keys(App.CHARS).forEach(function (k) {
    var c = App.CHARS[k];
    c.img = 'Characters/' + k + '.png';
    c.scene = 'Scenes/morning.jpg'; c.place = c.name;
  });
  App.CHARS.coordinator = App.CHARS.teacher;

  App.ZONES = [
    { n: 1, name: 'Morning', place: 'Ready for a good day', badge: 'Ready for the Day', scene: 'Scenes/morning.jpg', chars: ['mina', 'ayaan', 'sameera'], x: 17, y: 46 },
    { n: 2, name: 'Recess', place: 'Listen and play together', badge: 'Listening Friend', scene: 'Scenes/recess.jpg', chars: ['dave', 'neel', 'kabir'], x: 50, y: 42 },
    { n: 3, name: 'Afternoon', place: 'Make kindness visible', badge: 'Kind Classmate', scene: 'Scenes/afternoon.jpg', chars: ['ira', 'akash', 'kim'], x: 83, y: 46 }
  ];

  /* One entry per question, same order as content.js. guide = what to do. */
  function m(title, short, char, cta, guide) { return { title: title, short: short, char: char, cta: cta, guide: guide }; }
  App.MISSIONS = [
    m('The Shared Crayon Box', 'Crayon Box', 'mina', 'Save to Journal', 'Put ONE thought bubble into Mina’s journal. Drag it, or tap it.'),
    m('Calm the Cloud', 'Calm Cloud', 'mina', 'Help Mina', 'Walk Mina to ONE corner. Drag her, or tap a corner.'),
    m('Breakfast Energy Station', 'Energy', 'ayaan', 'Charge Up', 'Plug ONE habit card into Ayaan’s energy battery.'),
    m('Ayaan’s Confidence Kit', 'Confidence', 'ayaan', 'Zip the Bag', 'Pack ONE kit into Ayaan’s bag.'),
    m('Fork in the Day', 'The Fork', 'sameera', 'Look Closer', 'Move the magnifying glass to ONE signpost.'),
    m('Make Room for Both', 'Planner', 'sameera', 'Set the Plan', 'Stick ONE plan strip on Sameera’s planner.'),
    m('Bring Teammates In', 'Team Circle', 'dave', 'Call the Team', 'Put ONE plan card in the middle of the team circle.'),
    m('Pass the Listening Token', 'Token', 'ali', 'Pass It On', 'Give Ali’s listening token to ONE action.'),
    m('Reset the Game', 'Restart', 'dave', 'Blow the Whistle', 'Slide ONE comic strip into the restart board.'),
    m('Listen to the Captain', 'Captain', 'neel', 'Do It', 'Shine the spotlight on what Neel should do.'),
    m('Ask at the Right Time', 'Question', 'neel', 'Play It', 'Place Neel’s question token at ONE moment.'),
    m('Read Face and Words', 'Check In', 'kabir', 'Kick Off', 'Pass the ball to ONE picture to choose Neel’s move.'),
    m('Rahul’s Torn Picture', 'Torn Picture', 'ira', 'Stay Close', 'Put ONE response beside Rahul in the support space.'),
    m('Why Ira Stayed', 'Why She Stayed', 'ira', 'Finish Comic', 'Complete the comic: place ONE puzzle tile.'),
    m('Pause at the Shelf', 'First Step', 'akash', 'Take the Step', 'Hop Akash onto ONE stepping stone.'),
    m('The Reason to Speak Up', 'Speak Up', 'akash', 'Open Chest', 'Turn the golden key in ONE treasure chest.'),
    m('Poster Jobs That Fit', 'Job Board', 'kim', 'Pin the Plan', 'Push the pin into ONE plan on the job board.'),
    m('Finish the Poster', 'Caption', 'ian', 'Hang Poster', 'Tape ONE caption under the finished poster.')
  ];

  App.DIALOGUE = {
    opening: { who: 'teacher', scene: 'Scenes/title.jpg', lines: [
      'Today we are making a Good Day journal.',
      'Can you help your friends make kind choices, listen to one another and work together?',
      'Collect a journal page at each stop!'] },
    map: { who: 'teacher', lines: [
      'First stop: the morning classroom! Mina, Ayaan and Sameera need your help.',
      'Next stop: recess on the football field! The team is waiting for you.',
      'Last stop: the afternoon art room! Let us make kindness visible.'] },
    mina_in: { who: 'mina', scene: 'Scenes/morning.jpg', lines: ['Good morning, class helper! We have art first. Will you help us have a good day?'] },
    dave_in: { who: 'dave', scene: 'Scenes/recess.jpg', lines: ['It is recess! Our football match got a little tricky. Come and help the team.'] },
    ira_in: { who: 'ira', scene: 'Scenes/afternoon.jpg', lines: ['Welcome to the art room! We are making a class kindness poster today.'] },
    badge: { who: 'teacher', lines: [
      'Well done! Your first journal page is ready: Ready for the Day.',
      'Great work! You earned the second journal page: Listening Friend.',
      'Wonderful! The last journal page is yours: Kind Classmate.'] },
    finale: { who: 'teacher', scene: 'Scenes/celebration.jpg', lines: [
      'Look at our finished poster beside your journal!',
      'You helped friends feel better, listened to them and worked together.',
      'These are skills you can use every day.'] },
    report: { who: 'teacher', lines: ['Here is your journal report. See all the skills you explored today!'] }
  };

  /* the screen flow */
  var F = [{ type: 'title' }, { type: 'dialog', id: 'opening' }], qi = 0, Q = window.CONTENT.questions;
  App.STORIES = [];
  App.ZONES.forEach(function (z) {
    F.push({ type: 'map', zone: z.n });
    F.push({ type: 'dialog', id: ['mina', 'dave', 'ira'][z.n - 1] + '_in', zone: z.n });
    /* a story slide before each set of questions that share a scenario */
    for (var i = 0; i < 6; i++, qi++) {
      var key = Q[qi].story;
      if (!qi || Q[qi - 1].story !== key) {
        App.STORIES.push({ text: Q[qi].scenario, first: qi, count: Q.filter(function (x) { return x.story === key; }).length });
        F.push({ type: 'scene', n: App.STORIES.length - 1, zone: z.n });
      }
      F.push({ type: 'mission', q: qi, zone: z.n });
    }
    F.push({ type: 'badge', zone: z.n });
  });
  F.push({ type: 'dialog', id: 'finale' }, { type: 'trophy' }, { type: 'report' });
  App.FLOW = F;

  /* every clip in Assets/Audio/VO, with its speaker and exact words (tools/make_vo.py reads this) */
  App.VO = (function () {
    var list = [];
    function add(id, who, text) { list.push({ id: id, voice: App.CHARS[who].voice, text: text }); }
    Object.keys(App.DIALOGUE).forEach(function (k) {
      var d = App.DIALOGUE[k];
      d.lines.forEach(function (t, i) { add((k === 'report' ? 'report' : k + '_' + (i + 1)), d.who, t); });
    });
    App.STORIES.forEach(function (st, i) { add('story_' + (i + 1), 'teacher', st.text); });
    window.CONTENT.questions.forEach(function (q, i) { add('mission_' + (i < 9 ? '0' : '') + (i + 1), 'teacher', q.stem); });
    return list;
  })();
  App.RECORDED = App.VO.map(function (v) { return v.id; });
})();
