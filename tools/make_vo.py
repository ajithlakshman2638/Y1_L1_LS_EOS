"""Make the voice-over clips and js/durations.js.

    python tools/make_vo.py            make missing clips
    python tools/make_vo.py --all      make every clip again

Needs: pip install edge-tts, plus node and ffprobe on PATH.
The words come from js/content.js and js/story.js (App.VO), so there is one source of truth.
"""
import asyncio, json, os, subprocess, sys
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'Assets', 'Audio', 'VO')
VOICES = {
    'teacher': ('en-IN-NeerjaNeural', '-8%', '+0Hz'),
    'kid': ('en-US-AnaNeural', '-6%', '+0Hz'),
    'boy': ('en-US-AnaNeural', '-6%', '-14Hz'),
}

READ = """
global.window = global;
window.App = {};
require('./js/content.js'); require('./js/story.js');
process.stdout.write(JSON.stringify(window.App.VO));
"""


def script():
    return json.loads(subprocess.check_output(['node', '-e', READ], cwd=ROOT).decode('utf-8'))


async def main():
    os.makedirs(OUT, exist_ok=True)
    clips = script()
    for c in clips:
        path = os.path.join(OUT, c['id'] + '.mp3')
        if os.path.exists(path) and '--all' not in sys.argv:
            continue
        voice, rate, pitch = VOICES[c['voice']]
        await edge_tts.Communicate(c['text'], voice, rate=rate, pitch=pitch).save(path)
        print(c['id'])
    seconds = {}
    for c in clips:
        d = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                                     os.path.join(OUT, c['id'] + '.mp3')])
        seconds[c['id']] = round(float(d), 2)
    with open(os.path.join(ROOT, 'js', 'durations.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* made by tools/make_vo.py: length of each clip in seconds */\nwindow.App.VO_SECONDS = %s;\n' % json.dumps(seconds))
    print(len(clips), 'clips')


asyncio.run(main())
