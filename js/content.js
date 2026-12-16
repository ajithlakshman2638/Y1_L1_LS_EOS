/* ==========================================================
   content.js - the signed-off Level 1 Life Skills EOS questions.
   Source: Google Sheet "Y1_LS_BOS_EOS_RW", tab L1_LS, EoS rows 3-37.
   Scenario, question, options and keys are copied word for word.
   Do NOT edit wording or keys here without content QC.
   PROVISIONAL until confirmed: lo, bloom, difficulty, weights, bands
   (these are not in the sheet; they follow the sample project).
   Order = the storyline's play order. ref = ILM, question and sheet row.
   feedback = storyline review feedback, shown only on the report.
   ========================================================== */
(function () {
  'use strict';
  var S = {
    mina: 'Mina cannot find her crayons and feels upset. Her friend shares hers, and Mina feels better.',
    ayaan: 'Ayaan skips breakfast, rushes to school, and feels tired during games. Later, he feels upset seeing others play better.',
    sameera: 'Sameera has dance practice after school, but she also has an assignment due the next day.',
    dave: 'During a group game, Dave and Ali argue loudly after their team loses, while others watch.',
    kabir: 'Kabir shares the team’s plan for the football match, but Neel is busy tying his shoelaces and misses some parts of the plan.',
    ira: 'During art class, Ira sees Rahul sitting quietly after his drawing gets torn by mistake.',
    akash: 'Akash sees his friend take someone else’s water bottle and put it in his bag. He feels nervous but decides to speak up.',
    ian: 'Ian and Kim are making a poster. They argue because both of them want to draw, and no one wants to write.'
  };
  var BLOOM = { R: ['Understand', 'Recall/Understand', 'Easy'], A: ['Apply', 'Application', 'Medium'], H: ['Evaluate', 'HOTS', 'Hard'] };
  function q(ilm, n, row, level, scenario, stem, options, key, feedback) {
    var b = BLOOM[level];
    return { qid: ilm + '-Q' + n, ref: ilm + ' Q' + n + ', row ' + row, ilmCode: ilm, lo: 'LS.L1.' + ilm.slice(-2) + '.' + n,
      bloom: b[0], thinkingLevel: b[1], difficulty: b[2], type: 'mcq-single', lockOptionOrder: false,
      story: scenario, scenario: S[scenario], stem: stem, options: options, correct: [key], feedback: feedback };
  }

  window.CONTENT = {
    schema: 'ulipsu.eos-content.v1', eosId: 'EOS_L1_LS', packageId: 'EOS_L1_LS_v1.0.0', title: 'Level 1 · Life Skills EOS',
    level: 1, theme: 'LS', themeName: 'Life Skills', version: '1.0.0', estimatedMinutes: 25,
    scoringConfig: {
      weightsByThinkingLevel: { 'Recall/Understand': 4, 'Application': 6, 'HOTS': 10 },
      maxRankPoints: 120,
      bands: [
        { minPercent: 85, band: 'Gold', title: 'Super Helper', cssClass: 'band-gold' },
        { minPercent: 70, band: 'Silver', title: 'Kind Helper', cssClass: 'band-silver' },
        { minPercent: 50, band: 'Bronze', title: 'Growing Helper', cssClass: 'band-bronze' },
        { minPercent: 0, band: 'Explorer', title: 'Curious Helper', cssClass: 'band-explorer' }
      ]
    },
    ilms: [
      { code: 'L1LS01', name: 'Tame Your Emotions – Take Control Today!' },
      { code: 'L1LS02', name: 'Building The Better You – Self Development' },
      { code: 'L1LS03', name: 'Be a Choice Crafter – Decision-Making' },
      { code: 'L1LS05', name: 'Bridging Differences – Interpersonal Skills' },
      { code: 'L1LS06', name: 'Speak Easy, Listen Loud – Effective Communication' },
      { code: 'L1LS04', name: 'Show You Care – Thinking Before Acting' },
      { code: 'L1LS07', name: 'Stand Up For What’s Right – Integrity Matters' },
      { code: 'L1LS08', name: 'Power In Unity – Teamwork And Collaboration' }
    ],
    questions: [
      /* Milestone 1 - Morning */
      q('L1LS01', 1, 3, 'R', 'mina', 'Why does Mina feel better after her friend shares crayons with her?',
        ['Because the crayons she got were better', 'Because she felt cared for by her friend', 'Because she got to use more colours'], 1,
        'A caring friend helped Mina feel supported, not just gave her more crayons.'),
      q('L1LS01', 2, 5, 'A', 'mina', 'What should Mina do to calm down if she starts feeling upset again?',
        ['Wait until the feeling goes away', 'Think about what went wrong', 'Take slow and deep breaths'], 2,
        'Slow, deep breaths can help us calm our feelings.'),
      q('L1LS02', 1, 7, 'R', 'ayaan', 'Which habit could help Ayaan feel more energetic?',
        ['Waking up early to play', 'Eating a healthy breakfast', 'Finishing homework on time'], 1,
        'A healthy breakfast can give Ayaan energy for his day.'),
      q('L1LS02', 2, 9, 'A', 'ayaan', 'What should Ayaan do next time to feel better and play confidently?',
        ['Follow healthy habits and tell himself, ‘I can do it’', 'Practise more and wait until he feels ready', 'Watch how others play before joining them'], 0,
        'Healthy habits and encouraging words can help us feel ready to try.'),
      q('L1LS03', 1, 11, 'R', 'sameera', 'What should Sameera think about before deciding what to do?',
        ['What the outcome of each option is', 'What feels easier at the moment', 'What her friends would choose to do'], 0,
        'Thinking about what may happen helps us make a better choice.'),
      q('L1LS03', 2, 13, 'H', 'sameera', 'If Sameera wants to do well in both dance and the assignment, what is the best decision she can make?',
        ['Finish her homework first, even if she misses part of the practice', 'Do part of the homework, go to practice and finish homework later', 'Go to the dance practice, then complete homework after returning'], 1,
        'With a little planning, Sameera can manage both commitments.'),
      /* Milestone 2 - Recess */
      q('L1LS05', 1, 19, 'R', 'dave', 'Which action shows that someone is being a good friend here?',
        ['Helping both feel heard and included', 'Choosing one side and supporting it', 'Ignoring them and continuing to play'], 0,
        'A good friend makes sure both people feel heard and included.'),
      q('L1LS05', 2, 21, 'A', 'dave', 'How can Ali show active listening if Dave explains his side?',
        ['Think of his reply while Dave is still talking', 'Listen patiently and ask him to explain further', 'Try to solve the problem before he finishes'], 1,
        'Listening patiently and asking gently shows you care what someone means.'),
      q('L1LS05', 3, 23, 'H', 'dave', 'What is the best way to solve this conflict as a team?',
        ['Stay calm, listen to both, and agree together', 'Take turns sharing ideas and choose one solution', 'Pick one idea quickly and move on together'], 0,
        'A calm discussion and agreement help the whole team solve a conflict.'),
      q('L1LS06', 1, 25, 'R', 'kabir', 'What should Neel do while Kabir is speaking?',
        ['Quickly finish tying his laces while listening', 'Look at Kabir and listen to him attentively', 'Keep looking down and listen silently'], 1,
        'Giving full attention helps us understand a speaker.'),
      q('L1LS06', 2, 27, 'A', 'kabir', 'What should Neel do next to understand the plan clearly?',
        ['Ask Kabir after he finishes speaking', 'Ask right away to clear any doubts', 'Ask a teammate and follow the plan'], 0,
        'Waiting for a speaker to finish before asking helps keep communication clear.'),
      q('L1LS06', 3, 29, 'H', 'kabir', 'What should Neel do when Kabir says, ‘I’m fine,’ but looks upset?',
        ['Notice and ask Kabir how he feels', 'Trust his words and continue playing', 'Notice the change, but continue playing'], 0,
        'Words and body language may differ; a kind check-in can help.'),
      /* Milestone 3 - Afternoon */
      q('L1LS04', 1, 15, 'R', 'ira', 'What action shows empathy towards Rahul?',
        ['Feeling bad about the drawing', 'Drawing a new picture for Rahul', 'Understanding how Rahul feels'], 2,
        'Empathy means trying to understand how someone else feels.'),
      q('L1LS04', 2, 17, 'H', 'ira', 'If Ira decides to stay with Rahul instead of walking away, what does this show?',
        ['She was feeling responsible for what happened.', 'She was thinking about his feelings before acting.', 'She was trying to fix the torn drawing for him.'], 1,
        'Ira thought about Rahul’s feelings before deciding what to do.'),
      q('L1LS07', 1, 31, 'A', 'akash', 'What should Akash do first to handle this well?',
        ['Take a deep breath and stay calm', 'Yell at his friend and ask him to return it', 'Walk away since it wasn’t his bottle'], 0,
        'Calming down first helps Akash decide how to speak up safely.'),
      q('L1LS07', 2, 33, 'H', 'akash', 'Why is speaking up the right thing to do, even if it makes Akash uncomfortable?',
        ['His friend will get in trouble if he’s caught later', 'Speaking up will make everyone respect Akash', 'Honesty matters more than avoiding discomfort'], 2,
        'Being honest matters even if speaking up feels difficult.'),
      q('L1LS08', 1, 35, 'A', 'ian', 'What should Ian and Kim do first to work as a team?',
        ['Toss a coin to decide who does what', 'Decide roles based on strengths', 'Let the stronger one choose everything'], 1,
        'Working out roles together based on strengths helps the team.'),
      q('L1LS08', 2, 37, 'H', 'ian', 'Why is splitting tasks based on strengths the best way to finish the poster?',
        ['It gives each person an equal share of what they want.', 'It makes sure no one does more work than the other.', 'It helps the team reach the best possible outcome.'], 2,
        'Team members can use different strengths to make their shared work better.')
    ]
  };
})();
