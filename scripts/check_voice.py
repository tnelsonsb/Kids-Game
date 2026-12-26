"""Checks the ElevenLabs clips. Run it via `npm run make-voice -- --check` (free, offline).

It can't tell whether the words are right; it measures. Every line must have a clip, and a clip
is flagged when it is silent, cut off, has a long gap, or is much longer or shorter than other
lines with as many letters and pauses. The flagged ones, plus every line with a delivery tag,
go on a page to listen to: tools/voicegen/samples/relisten.html
"""
import base64
import html
import os
import re

import numpy as np

SLOW, FAST = 1.35, 0.72  # flagged when this many times the expected length (strict: most flagged clips are fine)
LONG_GAP_S = 1.0


def loudness(audio: np.ndarray, rate: int) -> np.ndarray:
    """How loud each 1/50 second is."""
    n = rate // 50
    return np.sqrt(np.mean(audio[:len(audio) // n * n].reshape(-1, n) ** 2, axis=1))


def longest_gap(level: np.ndarray) -> float:
    gap = best = 0
    for quiet in level < level.max() * 0.03:
        gap = gap + 1 if quiet else 0
        best = max(best, gap)
    return best / 50


def check(lines: list[dict], made: dict, out_dir: str, engines, tidy, user_exts, page: str) -> int:
    missing, facts = [], {}
    own = 0
    for l in lines:
        lid = l['id']
        engine = engines[l['say'][0]]
        mp3 = os.path.join(out_dir, f'{lid}.mp3')
        if any(os.path.exists(os.path.join(out_dir, lid + e)) for e in user_exts) or (lid not in made and os.path.exists(mp3)):
            own += 1
            continue
        if made.get(lid) != l['key'] or not os.path.exists(mp3) or not os.path.exists(engine.cached(l['spoken'])):
            missing.append(lid)
            continue
        if l['say'] in facts:
            facts[l['say']]['ids'].append(lid)
            continue
        raw, rate = engine.record(l['spoken'], False)
        sound = tidy(raw, rate)
        level = loudness(raw, rate)
        text = l['text']
        facts[l['say']] = {
            'ids': [lid], 'voice': l['say'][0], 'text': text, 'tags': l.get('tags'), 'peak': float(np.abs(raw).max()),
            'seconds': len(sound) / rate, 'gap': longest_gap(loudness(sound, rate)[4:-4]) if level.max() > 0 else 0,
            'cut': bool(level[-1] > level.max() * 0.35), 'mp3': os.path.getsize(mp3) / 8000,
            'letters': len(re.findall(r'\w', text)), 'stops': len(re.findall(r'\.\.\.|[.!?,]+', text)),
        }

    # What is a normal length? Each narrator has their own pace. Learned from the clips themselves (twice: the second time without the odd ones).
    rows = list(facts.values())
    x = np.array([[1, f['letters'], f['stops']] for f in rows], dtype=float)
    y = np.array([f['seconds'] for f in rows])
    voices = np.array([f['voice'] for f in rows])
    ratio = np.ones(len(rows))
    for v in set(voices):
        mine = voices == v
        keep = mine
        for _ in range(2):
            fit = np.linalg.lstsq(x[keep], y[keep], rcond=None)[0]
            ratio[mine] = y[mine] / np.maximum(0.4, x[mine] @ fit)
            keep = mine & (ratio < SLOW) & (ratio > FAST)

    flagged = []
    for f, r in zip(rows, ratio):
        why = []
        if f['peak'] < 0.02:
            why.append('silent')
        if r > SLOW:
            why.append(f'long for its words ({r:.1f}x)')
        if r < FAST:
            why.append(f'short for its words ({r:.1f}x)')
        if f['gap'] > LONG_GAP_S:
            why.append(f"{f['gap']:.1f} s gap inside")
        if f['cut']:
            why.append('may be cut off at the end')
        if abs(f['mp3'] - f['seconds']) > 0.3:
            why.append('the MP3 is not as long as the recording')
        f['why'] = ', '.join(why)
        if why:
            flagged.append((abs(np.log(r)), f))
    flagged = [f for _, f in sorted(flagged, key=lambda p: -p[0])]
    tagged = [f for f in rows if f['tags'] and not f['why']]

    print(f'{len(lines)} lines: {len(lines) - len(missing) - own} have their clip, {own} are your own recordings, {len(missing)} missing or out of date.')
    for lid in missing:
        print(f'  MISSING {lid}')
    print(f'{len(flagged)} recordings to listen to again:')
    for f in flagged:
        print(f"  {f['ids'][0]:30} {f['seconds']:4.1f} s  {f['why']}  \"{f['text']}\"" + (f"  (+{len(f['ids']) - 1} same)" if len(f['ids']) > 1 else ''))

    def section(title: str, items: list[dict]) -> str:
        out = f'<h2>{title} ({len(items)})</h2>'
        for f in items:
            with open(os.path.join(out_dir, f"{f['ids'][0]}.mp3"), 'rb') as m:
                data = base64.b64encode(m.read()).decode()
            note = html.escape(f['why'] or f['tags'])
            out += (f"<section><p>{html.escape(f['text'])}</p><small>{note}</small>"
                    f"<audio controls preload=metadata src=\"data:audio/mpeg;base64,{data}\"></audio><code>{html.escape(', '.join(f['ids']))}</code></section>")
        return out
    os.makedirs(os.path.dirname(page), exist_ok=True)
    with open(page, 'w', encoding='utf8') as f:
        f.write('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Clips to listen to again</title>'
                '<style>body{font:17px/1.45 system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;background:#fff;color:#2b211b}'
                'section{border-top:1px solid #ccc;padding:12px 0}p{margin:0;font-size:20px}small,code{color:#6a5a50;font-size:15px;display:block}'
                'audio{width:100%;margin:6px 0}</style><h1>Clips to listen to again</h1>'
                + section('Flagged by the check', flagged) + section('Lines with a delivery tag', tagged) + '</html>')
    print(f'Listen to them on {page}')
    return 1 if missing else 0
