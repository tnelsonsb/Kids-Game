"""Makes MP3 voice clips. Run it via `npm run make-voice` (see scripts/make-voice.ts).

Two engines (both offline, both in the private toolbox tools/voicegen):
  - kokoro: the game's voice. "teacher" = a 50/50 blend of Kokoro's af_heart and af_sky
            voices, a bit slow, for a warm, sing-song preschool-teacher sound.
  - piper:  the older voices (kristin, ljspeech), kept for comparison.
Every clip gets its quiet start/end trimmed and its loudness evened out, so all
lines sound equally loud.
"""
import argparse
import hashlib
import json
import os
import sys

import lameenc
import numpy as np

VOICES_DIR = os.path.join('tools', 'voicegen', 'voices')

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
SAMPLE_IDS = ['pizza.intro', 'topping.olive', 'pizza.bake.done', 'pizza.serve.yum']

USER_EXTS = ('.m4a', '.wav', '.aac')  # files a parent recorded: never touched
MANIFEST = '_generated.json'          # which .mp3 files this script made


class KokoroEngine:
    def __init__(self, voice: str):
        from kokoro_onnx import Kokoro
        self.k = Kokoro(os.path.join(VOICES_DIR, 'kokoro-v1.0.onnx'), os.path.join(VOICES_DIR, 'voices-v1.0.bin'))
        self.style = sum(self.k.get_voice_style(v) * w for v, w in KOKORO_VOICES[voice])
        self.settings = f'kokoro|{KOKORO_VOICES[voice]}|{KOKORO_SPEED}'

    def say(self, text: str) -> tuple[np.ndarray, int]:
        audio, rate = self.k.create(text, voice=self.style, speed=KOKORO_SPEED, lang='en-us')
        return np.asarray(audio, dtype=np.float32), rate


class PiperEngine:
    def __init__(self, voice: str):
        from piper import PiperVoice, SynthesisConfig
        model = os.path.join(VOICES_DIR, {'kristin': 'en_US-kristin-medium.onnx', 'ljspeech': 'en_US-ljspeech-high.onnx'}[voice])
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


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--lines', required=True)
    ap.add_argument('--engine', required=True, choices=['kokoro', 'piper'])
    ap.add_argument('--voice', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--sample', action='store_true')
    a = ap.parse_args()

    lines = json.load(open(a.lines, encoding='utf8'))
    out_dir = a.out
    if a.sample:
        out_dir = os.path.join('tools', 'voicegen', 'samples', a.voice)
        lines = [l for l in lines if l['id'] in SAMPLE_IDS]
    os.makedirs(out_dir, exist_ok=True)

    manifest_path = os.path.join(out_dir, MANIFEST)
    made = {} if a.sample or not os.path.exists(manifest_path) else json.load(open(manifest_path, encoding='utf8'))

    engine = KokoroEngine(a.voice) if a.engine == 'kokoro' else PiperEngine(a.voice)
    settings = f'{engine.settings}|{TARGET_RMS_DB}|{MP3_KBPS}'

    created = skipped = kept_user = 0
    for line in lines:
        lid, text = line['id'], line['text']
        mp3_path = os.path.join(out_dir, f'{lid}.mp3')
        if any(os.path.exists(os.path.join(out_dir, lid + ext)) for ext in USER_EXTS):
            # The parent recorded this one. Remove our generated copy so theirs is used.
            if lid in made and os.path.exists(mp3_path):
                os.remove(mp3_path)
            made.pop(lid, None)
            kept_user += 1
            continue
        key = hashlib.sha1(f'{text}|{settings}'.encode()).hexdigest()[:12]
        if not a.force and made.get(lid) == key and os.path.exists(mp3_path):
            skipped += 1
            continue
        audio, rate = engine.say(text)
        write_mp3(tidy(audio, rate), rate, mp3_path)
        made[lid] = key
        created += 1
        print(f'  made {lid}.mp3  "{text}"', flush=True)

    # Forget lines that no longer exist.
    ids = {l['id'] for l in lines}
    if not a.sample:
        for lid in [k for k in made if k not in ids]:
            p = os.path.join(out_dir, f'{lid}.mp3')
            if os.path.exists(p):
                os.remove(p)
            del made[lid]
        json.dump(dict(sorted(made.items())), open(manifest_path, 'w', encoding='utf8'), indent=1)

    print(f'Done: {created} made, {skipped} unchanged, {kept_user} kept as your own recordings.')


if __name__ == '__main__':
    sys.exit(main())
