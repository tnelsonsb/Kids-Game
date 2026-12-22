"""Makes MP3 voice clips. Run it via `npm run make-voice` (see scripts/make-voice.ts).

Three engines:
  - elevenlabs: the game's voice. Made online by ElevenLabs with the key in .env, and paid
            for per letter. The game itself never goes online: it only plays the finished MP3s.
            Every recording that comes back is kept in the toolbox (elevenlabs-cache), so the
            same words are never paid for twice, even if a run is stopped halfway.
  - kokoro: offline, in the private toolbox tools/voicegen. "teacher" (the voice before
            ElevenLabs) = a 50/50 blend of Kokoro's af_heart and af_sky, a bit slow.
  - piper:  offline too; the older voices (kristin, ljspeech), kept for comparison.
Every clip gets its quiet start/end trimmed and its loudness evened out, so all
lines sound equally loud.
"""
import argparse
import hashlib
import http.client
import json
import os
import sys
import time
import urllib.error
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor, as_completed

import lameenc
import numpy as np

# ElevenLabs settings. (Eleven v4 has only these two dials: no speed, no style.)
ELEVEN_API = 'https://api.elevenlabs.io/v1'
ELEVEN_VOICE = 'r1KmysJdVYZjJCm4mL3b'
ELEVEN_MODEL = 'eleven_v4'
ELEVEN_SETTINGS = {'stability': 0.5, 'similarity_boost': 0.75}
ELEVEN_RATE = 24000        # sound quality asked for (same as Kokoro's)
ELEVEN_AT_ONCE = 2         # clips made at the same time (even the free plan allows 2)
ELEVEN_TRIES = 7           # when ElevenLabs is busy: wait 2, 4, 8... seconds and try again
ELEVEN_USD_PER_1000 = 0.08 # list price in Dec 2026, only for the --dry-run estimate

# Kokoro voices: a name, or a blend of names with weights.
KOKORO_VOICES = {
    'teacher': [('af_heart', 0.5), ('af_sky', 0.5)],
    'heart': [('af_heart', 1.0)],
}
KOKORO_SPEED = 0.85   # < 1 = slower (clear and gentle for little ears)

# Piper settings (older voices).
LENGTH_SCALE = 1.12
NOISE_SCALE = 0.6
NOISE_W = 0.8

SENTENCE_GAP_S = 0.25  # pause between sentences (Piper)
EDGE_SILENCE_S = 0.08  # tiny pause at start and end
TARGET_RMS_DB = -18.0  # how loud every clip is (all the same)
PEAK_LIMIT = 0.92
MP3_KBPS = 64

# Lines used for --sample (a quick listen before making everything).
SAMPLE_IDS = [
    'home.hello', 'chef.hello',                                       # greetings
    'pizza.sauce.hint', 'house.dump.hint', 'snowman.roll.intro',      # instructions
    'common.count.3', 'pizza.slice.quarters',                         # counting
    'fruit.strawberry', 'garage.paint.blue',                          # single words
    'common.sleepy',                                                  # whisper
    'chef.giggle',                                                    # giggle
    'bear.surprise.hiccups',                                          # hiccups
    'pizza.serve.yum', 'farm.say.cow', 'tree.star.done',              # thanks, animal, wonder
]

USER_EXTS = ('.m4a', '.wav', '.aac')  # files a parent recorded: never touched
MANIFEST = '_generated.json'          # which .mp3 files this script made


class StopRun(Exception):
    """Something the script can't fix by waiting (no credits left, wrong key...)."""


def read_key() -> str:
    """The ElevenLabs key from .env. Never print it."""
    if os.path.exists('.env'):
        for row in open('.env', encoding='utf-8-sig'):
            name, _, value = row.partition('=')
            if name.strip() == 'ELEVENLABS_API_KEY' and value.strip():
                return value.strip().strip('"\'')
    raise StopRun('There is no key in .env (the line ELEVENLABS_API_KEY=...).')


class ElevenLabsEngine:
    def __init__(self, toolbox: str):
        self.cache = os.path.join(toolbox, 'elevenlabs-cache')
        dials = ','.join(f'{k}={v}' for k, v in sorted(ELEVEN_SETTINGS.items()))
        self.settings = f'elevenlabs|{ELEVEN_VOICE}|{ELEVEN_MODEL}|{dials}|{ELEVEN_RATE}'
        self.credits = 0.0  # what this run really cost, as reported by ElevenLabs

    def cached(self, spoken: str) -> str:
        """Where the untouched recording of these words is kept."""
        return os.path.join(self.cache, hashlib.sha1(f'{spoken}|{self.settings}'.encode()).hexdigest()[:16] + '.wav')

    def record(self, spoken: str, again: bool) -> tuple[np.ndarray, int]:
        """The recording of these words: from the cache, or (paid) from ElevenLabs."""
        path = self.cached(spoken)
        if again or not os.path.exists(path):
            pcm = self.ask(spoken)
            os.makedirs(self.cache, exist_ok=True)
            with wave.open(path + '.part', 'wb') as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(ELEVEN_RATE)
                w.writeframes(pcm)
            os.replace(path + '.part', path)
        with wave.open(path, 'rb') as w:
            data = w.readframes(w.getnframes())
        return np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768, ELEVEN_RATE

    def ask(self, spoken: str) -> bytes:
        url = f'{ELEVEN_API}/text-to-speech/{ELEVEN_VOICE}?output_format=pcm_{ELEVEN_RATE}'
        body = json.dumps({'text': spoken, 'model_id': ELEVEN_MODEL, 'language_code': 'en', 'voice_settings': ELEVEN_SETTINGS}).encode()
        for attempt in range(ELEVEN_TRIES):
            wait = min(60, 2 ** (attempt + 1))
            try:
                req = urllib.request.Request(url, data=body, headers={'xi-api-key': read_key(), 'Content-Type': 'application/json'})
                with urllib.request.urlopen(req, timeout=120) as res:
                    self.credits += float(res.headers.get('character-cost') or 0)
                    pcm = res.read()
                if len(pcm) < 2:
                    raise StopRun(f'ElevenLabs sent back an empty clip for "{spoken}".')
                return pcm[:len(pcm) // 2 * 2]
            except urllib.error.HTTPError as e:
                code, why = self.explain(e)
                if e.code == 402 or code in ('quota_exceeded', 'insufficient_credits'):
                    raise StopRun('Your ElevenLabs credits have run out. Add more, then run the same command again.') from None
                if e.code == 401:
                    raise StopRun(f'ElevenLabs did not accept the key in .env ({why}).') from None
                if e.code != 429 and e.code < 500:
                    raise StopRun(f'ElevenLabs said no to "{spoken}": {e.code} {why}') from None
                try:
                    wait = max(wait, min(120, int(e.headers.get('retry-after') or 0)))
                except ValueError:
                    pass
                trouble = f'busy ({e.code})'
            except (OSError, http.client.HTTPException):
                trouble = 'not reachable'
            if attempt + 1 < ELEVEN_TRIES:
                print(f'  ElevenLabs is {trouble}; trying again in {wait} s', flush=True)
                time.sleep(wait)
        raise StopRun('ElevenLabs kept being busy or unreachable. Run the same command again later.')

    @staticmethod
    def explain(e: urllib.error.HTTPError) -> tuple[str, str]:
        """The short error code and the sentence ElevenLabs sent with it."""
        try:
            d = json.loads(e.read())['detail']
            if not isinstance(d, dict):
                return '', str(d)[:300]
            return str(d.get('code') or d.get('status') or ''), str(d.get('message') or '')[:300]
        except Exception:
            return '', 'no reason given'


class KokoroEngine:
    def __init__(self, voice: str, voices_dir: str):
        from kokoro_onnx import Kokoro
        self.k = Kokoro(os.path.join(voices_dir, 'kokoro-v1.0.onnx'), os.path.join(voices_dir, 'voices-v1.0.bin'))
        self.style = sum(self.k.get_voice_style(v) * w for v, w in KOKORO_VOICES[voice])
        self.settings = f'kokoro|{KOKORO_VOICES[voice]}|{KOKORO_SPEED}'

    def say(self, text: str) -> tuple[np.ndarray, int]:
        audio, rate = self.k.create(text, voice=self.style, speed=KOKORO_SPEED, lang='en-us')
        return np.asarray(audio, dtype=np.float32), rate


class PiperEngine:
    def __init__(self, voice: str, voices_dir: str):
        from piper import PiperVoice, SynthesisConfig
        model = os.path.join(voices_dir, {'kristin': 'en_US-kristin-medium.onnx', 'ljspeech': 'en_US-ljspeech-high.onnx'}[voice])
        self.voice = PiperVoice.load(model)
        self.cfg = SynthesisConfig(length_scale=LENGTH_SCALE, noise_scale=NOISE_SCALE, noise_w_scale=NOISE_W)
        self.settings = f'piper|{voice}|{LENGTH_SCALE}|{NOISE_SCALE}|{NOISE_W}|{SENTENCE_GAP_S}'

    def say(self, text: str) -> tuple[np.ndarray, int]:
        rate = self.voice.config.sample_rate
        gap = np.zeros(int(rate * SENTENCE_GAP_S), dtype=np.float32)
        pieces = []
        for i, chunk in enumerate(self.voice.synthesize(text, syn_config=self.cfg)):
            if i:
                pieces.append(gap)
            pieces.append(chunk.audio_int16_array.reshape(-1).astype(np.float32) / 32768)
        return np.concatenate(pieces), rate


def tidy(audio: np.ndarray, rate: int) -> np.ndarray:
    """Trims the quiet start/end, evens out the loudness, adds a tiny pause at each end."""
    level = np.abs(audio)
    loud = np.where(level > 0.01)[0]
    if len(loud):
        pad = int(rate * 0.03)
        audio = audio[max(0, loud[0] - pad): loud[-1] + pad]
    rms = float(np.sqrt(np.mean(audio ** 2))) or 1e-6
    audio = audio * (10 ** (TARGET_RMS_DB / 20) / rms)
    peak = float(np.abs(audio).max())
    if peak > PEAK_LIMIT:
        audio = audio * (PEAK_LIMIT / peak)
    edge = np.zeros(int(rate * EDGE_SILENCE_S), dtype=np.float32)
    return np.concatenate([edge, audio, edge])


def write_mp3(audio: np.ndarray, rate: int, path: str) -> None:
    pcm = (np.clip(audio, -1, 1) * 32767).astype(np.int16)
    enc = lameenc.Encoder()
    enc.set_bit_rate(MP3_KBPS)
    enc.set_in_sample_rate(rate)
    enc.set_channels(1)
    enc.set_quality(2)
    data = enc.encode(pcm.tobytes()) + enc.flush()
    with open(path, 'wb') as f:
        f.write(data)


def save_json(data: dict, path: str) -> None:
    """Written to the side first, so stopping halfway never leaves a broken file."""
    with open(path + '.part', 'w', encoding='utf8') as f:
        json.dump(dict(sorted(data.items())), f, indent=1)
    os.replace(path + '.part', path)


def recordings(engine, words: list[str], again: bool):
    """Records each different text once. Yields (words, sound, rate) as they get ready."""
    if not isinstance(engine, ElevenLabsEngine):
        for spoken in words:
            yield spoken, *engine.say(spoken)
        return
    with ThreadPoolExecutor(ELEVEN_AT_ONCE) as pool:
        jobs = {pool.submit(engine.record, spoken, again): spoken for spoken in words}
        stop = None
        try:
            for job in as_completed(jobs):
                if job.cancelled():
                    continue
                try:
                    audio, rate = job.result()
                except StopRun as e:
                    # Start nothing new, but keep the clips that are already paid for.
                    stop = stop or e
                    for other in jobs:
                        other.cancel()
                    continue
                yield jobs[job], audio, rate
        finally:
            for other in jobs:
                other.cancel()
        if stop:
            raise stop


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--lines', required=True)
    ap.add_argument('--engine', required=True, choices=['elevenlabs', 'kokoro', 'piper'])
    ap.add_argument('--voice', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--toolbox', required=True)
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--sample', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--only', action='append', default=[])
    a = ap.parse_args()

    lines = json.load(open(a.lines, encoding='utf8'))
    all_ids = {l['id'] for l in lines}
    unknown = [i for i in a.only if i not in all_ids]
    if unknown:
        raise StopRun(f'No voice line is called: {", ".join(unknown)}')

    if a.engine == 'elevenlabs':
        engine = ElevenLabsEngine(a.toolbox)
    else:
        engine = (KokoroEngine if a.engine == 'kokoro' else PiperEngine)(a.voice, os.path.join(a.toolbox, 'voices'))
    settings = f'{engine.settings}|{TARGET_RMS_DB}|{MP3_KBPS}'
    # Only ElevenLabs understands delivery tags; the other voices would read them aloud.
    for l in lines:
        l['spoken'] = f"{l['tags']} {l['text']}" if l.get('tags') and a.engine == 'elevenlabs' else l['text']

    if a.check:
        if a.engine != 'elevenlabs':
            raise StopRun('--check only knows the ElevenLabs clips.')
        from check_voice import check
        for l in lines:
            l['key'] = hashlib.sha1(f"{l['spoken']}|{settings}".encode()).hexdigest()[:12]
        with open(os.path.join(a.out, MANIFEST), encoding='utf8') as f:
            made = json.load(f)
        sys.exit(check(lines, made, a.out, engine, tidy, USER_EXTS, os.path.join(a.toolbox, 'samples', 'relisten.html')))

    out_dir = a.out
    if a.sample:
        out_dir = os.path.join(a.toolbox, 'samples', a.voice)
        lines = [l for l in lines if l['id'] in SAMPLE_IDS]
    if a.only:
        # Lines with exactly the same words share one recording, so they are redone together.
        words = {l['spoken'] for l in lines if l['id'] in a.only}
        lines = [l for l in lines if l['spoken'] in words]
    again = a.force or bool(a.only)

    manifest_path = os.path.join(out_dir, MANIFEST)
    made = {} if a.sample or not os.path.exists(manifest_path) else json.load(open(manifest_path, encoding='utf8'))

    todo: dict[str, list[dict]] = {}  # words -> the lines that say them
    skipped = kept_user = 0
    for line in lines:
        lid, spoken = line['id'], line['spoken']
        mp3_path = os.path.join(out_dir, f'{lid}.mp3')
        if any(os.path.exists(os.path.join(out_dir, lid + ext)) for ext in USER_EXTS):
            # The parent recorded this one. Remove our generated copy so theirs is used.
            if not a.dry_run:
                if lid in made and os.path.exists(mp3_path):
                    os.remove(mp3_path)
                made.pop(lid, None)
            kept_user += 1
            continue
        if not a.sample and lid not in made and os.path.exists(mp3_path):
            kept_user += 1  # an MP3 this script didn't make: also the parent's own
            continue
        line['key'] = hashlib.sha1(f'{spoken}|{settings}'.encode()).hexdigest()[:12]
        if not again and made.get(lid) == line['key'] and os.path.exists(mp3_path):
            skipped += 1
            continue
        todo.setdefault(spoken, []).append(line)

    if a.dry_run:
        clips = sum(len(v) for v in todo.values())
        print(f'Dry run, nothing made. Voice "{a.voice}": {clips} clips to make, {skipped} unchanged, {kept_user} your own recordings.')
        print(f'  Different recordings needed: {len(todo)} (lines with the same words share one)')
        if a.engine == 'elevenlabs':
            pay = [w for w in todo if again or not os.path.exists(engine.cached(w))]
            letters = sum(len(w) for w in pay)
            print(f'  Already paid for and kept: {len(todo) - len(pay)}')
            print(f'  To buy: {len(pay)} recordings, {letters} letters = about {letters} credits')
            print(f'  (counting 1 credit per letter; the 15 samples really cost less than half that; about ${letters / 1000 * ELEVEN_USD_PER_1000:.2f} at the list price)')
        return

    os.makedirs(out_dir, exist_ok=True)
    created = 0
    try:
        for spoken, audio, rate in recordings(engine, list(todo), again):
            sound = tidy(audio, rate)
            for line in todo[spoken]:
                lid = line['id']
                if not a.sample and lid not in made:
                    made[lid] = ''  # ours from the start, even if we're stopped right here
                    save_json(made, manifest_path)
                write_mp3(sound, rate, os.path.join(out_dir, f'{lid}.mp3'))
                made[lid] = line['key']
                if not a.sample:
                    save_json(made, manifest_path)
                created += 1
                print(f'  made {lid}.mp3  "{spoken}"', flush=True)

        # Forget lines that no longer exist.
        if not a.sample:
            for lid in [k for k in made if k not in all_ids]:
                p = os.path.join(out_dir, f'{lid}.mp3')
                if os.path.exists(p):
                    os.remove(p)
                del made[lid]
            save_json(made, manifest_path)
    finally:
        print(f'Done: {created} made, {skipped} unchanged, {kept_user} kept as your own recordings.')
        if a.engine == 'elevenlabs':
            print(f'ElevenLabs credits used: {engine.credits:.0f}')


if __name__ == '__main__':
    try:
        main()
    except StopRun as e:
        sys.exit(f'Stopped: {e}\nEverything made so far is saved.')
    except KeyboardInterrupt:
        sys.exit('Stopped. Everything made so far is saved; run the same command to carry on.')
