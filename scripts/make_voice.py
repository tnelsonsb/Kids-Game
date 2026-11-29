"""Makes MP3 voice clips with Piper. Run it via `npm run make-voice` (see scripts/make-voice.ts)."""
import argparse
import hashlib
import json
import os
import sys

import lameenc
import numpy as np
from piper import PiperVoice, SynthesisConfig

# How the voice sounds. Tweak and re-run with --force.
LENGTH_SCALE = 1.12   # > 1 = slower (a little slower for little ears)
NOISE_SCALE = 0.6     # expressiveness
NOISE_W = 0.8         # rhythm variation
SENTENCE_GAP_S = 0.25 # pause between sentences
EDGE_SILENCE_S = 0.08 # tiny pause at start and end
MP3_KBPS = 64

# Lines used for --sample (a quick listen before making everything).
SAMPLE_IDS = ['pizza.intro', 'topping.olive', 'pizza.bake.done', 'pizza.serve.yum']

USER_EXTS = ('.m4a', '.wav', '.aac')  # files a parent recorded: never touched
MANIFEST = '_generated.json'          # which .mp3 files this script made


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--lines', required=True)
    ap.add_argument('--model', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--sample', action='store_true')
    ap.add_argument('--voice-name', default='voice')
    a = ap.parse_args()

    lines = json.load(open(a.lines, encoding='utf8'))
    out_dir = a.out
    if a.sample:
        out_dir = os.path.join('tools', 'voicegen', 'samples', a.voice_name)
        lines = [l for l in lines if l['id'] in SAMPLE_IDS]
    os.makedirs(out_dir, exist_ok=True)

    manifest_path = os.path.join(out_dir, MANIFEST)
    made = {} if a.sample or not os.path.exists(manifest_path) else json.load(open(manifest_path, encoding='utf8'))

    voice = PiperVoice.load(a.model)
    cfg = SynthesisConfig(length_scale=LENGTH_SCALE, noise_scale=NOISE_SCALE, noise_w_scale=NOISE_W)
    settings = f'{os.path.basename(a.model)}|{LENGTH_SCALE}|{NOISE_SCALE}|{NOISE_W}|{SENTENCE_GAP_S}|{MP3_KBPS}'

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
        write_mp3(voice, cfg, text, mp3_path)
        made[lid] = key
        created += 1
        print(f'  made {lid}.mp3  "{text}"')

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


def write_mp3(voice: PiperVoice, cfg: SynthesisConfig, text: str, path: str) -> None:
    rate = voice.config.sample_rate
    pieces = []
    gap = np.zeros(int(rate * SENTENCE_GAP_S), dtype=np.int16)
    edge = np.zeros(int(rate * EDGE_SILENCE_S), dtype=np.int16)
    for i, chunk in enumerate(voice.synthesize(text, syn_config=cfg)):
        if i:
            pieces.append(gap)
        pieces.append(chunk.audio_int16_array.reshape(-1))
    audio = np.concatenate([edge, *pieces, edge])
    enc = lameenc.Encoder()
    enc.set_bit_rate(MP3_KBPS)
    enc.set_in_sample_rate(rate)
    enc.set_channels(1)
    enc.set_quality(2)
    data = enc.encode(audio.tobytes()) + enc.flush()
    with open(path, 'wb') as f:
        f.write(data)


if __name__ == '__main__':
    sys.exit(main())
