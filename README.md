# One Good School Day - Level 1 Life Skills end-of-stage game

Open `index.html` in a browser, or host the whole folder. There is nothing to build or install.

## What is inside
- 3 milestones (Morning, Recess, Afternoon), 6 activities each, 18 in total.
- `js/content.js`: scenario, question, options and keys from the `L1_LS` tab of `Y1_LS_BOS_EOS_RW`, weights, feedback
- `js/story.js`: characters, dialogue, milestones, activity titles and instructions
- `js/missions.js` and `css/activities.css`: the 18 activities
- `css/buttons.css`: the pink-to-coral button colours, in one place
- `js/core.js`: scoring, LMS link, sound, voice-over. `js/app.js`: screens and navigation
- `Assets/Images`: artwork made with Codex (`Characters`, `Scenes`, `Objects`)
- `Assets/Audio/VO`: 42 clips: story lines, 8 scenarios and the 18 questions. Options have no voice-over.
- A story slide reads each scenario once, before its 2 or 3 questions. The question screens show the scenario but read only the question.

## Assessment rules
- The options show while the question is read. They can be used only after the voice-over ends; the bar follows the clip.
- With the sound off, the bar runs for the same length, so muting is not a shortcut.
- A choice can be changed until the pink button is pressed. Then it is locked.
- Nothing shows right or wrong until the results are submitted. "Review my answers" then shows each answer.
- Journal pages are for completing a milestone, not for the score.
- Every drag can also be done by tapping or with the keyboard. There is no timer.
- Progress is saved after every choice. On return, the title screen offers "Continue My Day"; the header restart button (press twice) clears it.
- Inside an LMS (SCORM 1.2 / 2004) progress is kept in `cmi.suspend_data`, one per learner. Opened on its own, it is kept in the browser,
  so on a shared device the next child must press restart.
- The duration in the result counts from the first start, including time away.

## Please confirm before release
1. All 18 source items are MCQ; there is no arrangement or drag-and-drop item in the sheet. Drag and drop is the interaction only; scoring is one choice each.
2. Weights (4 / 6 / 10, total 120) and result bands follow the sample and are provisional. The storyline suggests 1 point per item.
3. Learning-outcome codes (`LS.L1.xx.x`), bloom and difficulty tags are provisional.
4. ILM names come from the project summary.
5. Save and resume was tested with a stand-in SCORM object, not a real LMS. Test it in yours.
6. The audience is suggested as Grades 1-4 in the storyline; confirm the level mapping.

## Changing the voice-over
Edit the words in `js/content.js` or `js/story.js`, delete the clip in `Assets/Audio/VO`, then run

    pip install edge-tts
    python tools/make_vo.py

It also rewrites `js/durations.js`. Voices: `en-IN-NeerjaNeural` (teacher and questions), `en-US-AnaNeural` (children).

After editing a css or js file, raise the `?v=` number in `index.html`.
