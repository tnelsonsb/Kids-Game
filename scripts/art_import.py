"""Cleans up images from art-inbox/ and puts them in the game. Run via `npm run art-import`.

For each picture in art-inbox/:
  1. remove the background: real transparency is kept; a flat colored backdrop (magenta) is
     keyed out; a white/grey or painted-checkerboard backdrop is removed from the edges inward
  2. clean stray specks (keeps the subject, drops little leftover bits)
  3. cut sheets into single items (grid from scripts/art-prompts.ts)
  4. trim, resize and center each item on its exact canvas (2x the in-game size)
  5. save as src/assets/images/<folder>/<name>.png and move the original to art-inbox/done/
"""
import json
import os
import shutil
import sys
import time
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

INBOX = 'art-inbox'
OUT = os.path.join('src', 'assets', 'images')
POSE_STATE = os.path.join(OUT, 'chars', '_pose-scale.json')
EXTS = ('.png', '.jpg', '.jpeg', '.webp')

# Character pose canvases: where the feet go (px from the bottom of the 2x canvas).
POSE_FEET_MARGIN = {'chef': 40, 'bear': 0}
POSE_TOP_MARGIN = 30


def main() -> int:
    specs = json.load(open(sys.argv[1], encoding='utf8'))
    images, batches = specs['images'], specs['batches']
    by_save = {b['saveAs'].rsplit('.', 1)[0].lower(): b for b in batches}
    files = sorted(f for f in os.listdir(INBOX) if f.lower().endswith(EXTS))
    if not files:
        print('art-inbox/ is empty. Save pictures there (names from PROMPTS.md), then run this again.')
        return 0
    state = json.load(open(POSE_STATE, encoding='utf8')) if os.path.exists(POSE_STATE) else {}
    made = []
    for f in files:
        base = f.rsplit('.', 1)[0].lower()
        batch = by_save.get(base)
        try:
            img = Image.open(os.path.join(INBOX, f)).convert('RGBA')
        except Exception as e:  # noqa: BLE001
            print(f'  ✗ {f}: could not open ({e})')
            continue
        if batch and batch.get('sheet'):
            made += import_sheet(img, batch['sheet'], images, f)
        else:
            key = batch.get('asset') if batch else find_key(base, images)
            if not key:
                print(f'  ✗ {f}: unknown name. Use a "Save as" name from PROMPTS.md (or an asset name from ASSETS.md).')
                continue
            made += import_single(img, key, images, state, f)
        done = os.path.join(INBOX, 'done')
        os.makedirs(done, exist_ok=True)
        shutil.move(os.path.join(INBOX, f), os.path.join(done, f'{time.strftime("%Y%m%d-%H%M%S")}-{f}'))
    if state:
        json.dump(state, open(POSE_STATE, 'w', encoding='utf8'), indent=1)
    print(f'\nDone: {len(made)} picture(s) updated. Check them at ?gallery, then play.')
    return 0


def find_key(base: str, images: dict) -> str | None:
    if base in images:
        return base
    matches = [k for k in images if k.split('.', 1)[1] == base]
    return matches[0] if len(matches) == 1 else None


# ---------------------------------------------------------------------------
# importing


def import_single(img: Image.Image, key: str, images: dict, state: dict, src: str) -> list:
    entry = images[key]
    w, h = entry['width'] * 2, entry['height'] * 2
    folder, name = key.split('.', 1)
    out = os.path.join(OUT, folder, f'{name}.png')
    if key.startswith('bg.'):
        # Backgrounds: 2800 px wide is plenty for the iPad (the game draws at up to 1.6x),
        # and WebP keeps the file small. Big full-screen pictures cost the most memory.
        w, h = 2800, round(2800 * h / w)
        out = os.path.join(OUT, folder, f'{name}.webp')
        result = cover(img, w, h)
    else:
        rgba = clean_specks(cut_out(img))
        character = pose_character(key)
        result = place_pose(rgba, w, h, character, key, state) if character else place_object(rgba, w, h)
    save(result, out)
    print(f'  ✓ {src} -> {out} ({w}x{h})')
    return [out]


def import_sheet(img: Image.Image, sheet: dict, images: dict, src: str) -> list:
    rgba = cut_out(img)
    cols, rows = sheet['cols'], sheet['rows']
    W, H = rgba.size
    made = []
    for i, key in enumerate(sheet['items']):
        if not key:
            continue
        c, r = i % cols, i // cols
        cell = rgba.crop((c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows))
        cell = clean_specks(cell, keep=0.15)
        if cell.getbbox() is None:
            print(f'  ✗ {src}: cell {i + 1} ({key}) looks empty, skipped')
            continue
        entry = images[key]
        w, h = entry['width'] * 2, entry['height'] * 2
        folder, name = key.split('.', 1)
        out = os.path.join(OUT, folder, f'{name}.png')
        save(place_object(cell, w, h), out)
        made.append(out)
        print(f'  ✓ {src} [{i + 1}] -> {out} ({w}x{h})')
    return made


# ---------------------------------------------------------------------------
# background removal


def cut_out(img: Image.Image) -> Image.Image:
    a = np.asarray(img).astype(np.int16)
    alpha = a[..., 3]
    if (alpha < 250).mean() > 0.02:
        return img  # already has real transparency
    rgb = a[..., :3]
    border = np.concatenate([rgb[:3].reshape(-1, 3), rgb[-3:].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
    colors = dominant_colors(border)
    saturated = any(int(c.max()) - int(c.min()) > 80 for c in colors)
    if saturated:
        return chroma_key(a, colors[0])
    return flood_remove(img, rgb, colors)


def dominant_colors(px: np.ndarray, top: int = 2) -> list:
    q = (px // 24) * 24 + 12
    keys, counts = np.unique(q, axis=0, return_counts=True)
    order = np.argsort(-counts)
    out = []
    for i in order[:top]:
        if counts[i] / len(px) > 0.15:
            sel = np.all(q == keys[i], axis=1)
            out.append(px[sel].mean(axis=0))
    return out or [np.median(px, axis=0)]


def chroma_key(a: np.ndarray, bg: np.ndarray) -> Image.Image:
    rgb = a[..., :3].astype(np.float32)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    t1, t2 = 70.0, 150.0
    alpha = np.clip((dist - t1) / (t2 - t1), 0, 1)
    # Un-mix the background color from soft edges (removes the magenta fringe).
    safe = np.maximum(alpha, 0.05)[..., None]
    fg = np.clip((rgb - (1 - safe) * bg) / safe, 0, 255)
    out = np.dstack([fg, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def flood_remove(img: Image.Image, rgb: np.ndarray, colors: list) -> Image.Image:
    """White/grey or checkerboard backdrop: remove only what's connected to the edges."""
    dist = np.min([np.sqrt(((rgb - c) ** 2).sum(axis=2)) for c in colors], axis=0)
    candidate = dist < 45
    bg = connected_from_border(candidate)
    a = np.asarray(img).copy()
    a[..., 3] = np.where(bg, 0, 255).astype(np.uint8)
    out = Image.fromarray(a, 'RGBA')
    # Soften the cut edge a touch.
    alpha = out.getchannel('A').filter(ImageFilter.GaussianBlur(0.8))
    out.putalpha(alpha)
    return out


def connected_from_border(mask: np.ndarray) -> np.ndarray:
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if mask[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if mask[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    # Row-run flood fill (fast enough for a few megapixels).
    while q:
        y, x = q.popleft()
        x0 = x
        while x0 > 0 and mask[y, x0 - 1] and not seen[y, x0 - 1]:
            x0 -= 1
            seen[y, x0] = True
        x1 = x
        while x1 < w - 1 and mask[y, x1 + 1] and not seen[y, x1 + 1]:
            x1 += 1
            seen[y, x1] = True
        for ny in (y - 1, y + 1):
            if 0 <= ny < h:
                row = mask[ny, x0:x1 + 1] & ~seen[ny, x0:x1 + 1]
                for xx in np.nonzero(row)[0]:
                    xx = x0 + int(xx)
                    if not seen[ny, xx]:
                        seen[ny, xx] = True
                        q.append((ny, xx))
    return seen


# ---------------------------------------------------------------------------
# cleanup and placement


def clean_specks(img: Image.Image, keep: float = 0.03) -> Image.Image:
    """Keep the big shapes, drop little leftover bits (works on a small copy for speed)."""
    alpha = np.asarray(img.getchannel('A'))
    if alpha.max() < 16:
        return img
    scale = min(1.0, 400 / max(alpha.shape))
    small = Image.fromarray((alpha > 96).astype(np.uint8) * 255).resize(
        (max(1, int(alpha.shape[1] * scale)), max(1, int(alpha.shape[0] * scale))), Image.Resampling.BOX
    )
    m = np.asarray(small) > 60
    labels = np.zeros(m.shape, dtype=np.int32)
    sizes = [0]
    lab = 0
    for y, x in zip(*np.nonzero(m)):
        if labels[y, x]:
            continue
        lab += 1
        count = 0
        q = deque([(y, x)])
        labels[y, x] = lab
        while q:
            cy, cx = q.popleft()
            count += 1
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < m.shape[0] and 0 <= nx < m.shape[1] and m[ny, nx] and not labels[ny, nx]:
                    labels[ny, nx] = lab
                    q.append((ny, nx))
        sizes.append(count)
    if lab == 0:
        return img
    biggest = max(sizes)
    keep_ids = [i for i, s in enumerate(sizes) if i and s >= biggest * keep]
    keep_small = np.isin(labels, keep_ids).astype(np.uint8) * 255
    keep_img = Image.fromarray(keep_small).filter(ImageFilter.MaxFilter(5)).resize(img.size, Image.Resampling.NEAREST)
    keep_full = np.asarray(keep_img) > 0
    a = np.asarray(img).copy()
    a[..., 3] = np.where(keep_full, a[..., 3], 0)
    return Image.fromarray(a, 'RGBA')


def place_object(img: Image.Image, w: int, h: int, margin: float = 0.04) -> Image.Image:
    box = img.getbbox()
    sub = img.crop(box)
    s = min(w * (1 - 2 * margin) / sub.width, h * (1 - 2 * margin) / sub.height)
    sub = sub.resize((max(1, round(sub.width * s)), max(1, round(sub.height * s))), Image.Resampling.LANCZOS)
    canvas = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    canvas.alpha_composite(sub, ((w - sub.width) // 2, (h - sub.height) // 2))
    return canvas


def pose_character(key: str) -> str | None:
    name = key.split('.', 1)[1]
    for c in POSE_FEET_MARGIN:
        if key.startswith('chars.') and name.startswith(c + '-') and name not in (f'{c}-body', f'{c}-head', f'{c}-hat'):
            # Only the pose files (chef-idle, chef-wave, bear-idle...), not the old SVG parts.
            if any(name.startswith(f'{c}-{p}') for p in ('idle', 'wave', 'cheer', 'sleep', 'blink', 'chomp', 'happy')):
                return c
    return None


def place_pose(img: Image.Image, w: int, h: int, character: str, key: str, state: dict) -> Image.Image:
    """Same scale and feet position for every pose of a character, so swapping poses doesn't jump."""
    box = img.getbbox()
    sub = img.crop(box)
    feet_margin = POSE_FEET_MARGIN[character]
    fit = min((h - POSE_TOP_MARGIN - feet_margin) / sub.height, w * 0.96 / sub.width)
    ref = state.get(character)
    if ref:
        # Scale relative to the first pose imported for this character (same framing from Gemini edits).
        s = ref['scale'] * ref['src_height'] / img.height
        if s > fit:
            print(f'    (note: {key} is bigger than the canvas at the shared scale; shrunk to fit)')
            s = fit
    else:
        s = fit
        state[character] = {'scale': s, 'src_height': img.height, 'from': key}
    # Feet anchor: horizontal middle of the bottom 8% of the figure.
    a = np.asarray(sub.getchannel('A'))
    rows = max(1, int(a.shape[0] * 0.08))
    xs = np.nonzero(a[-rows:].max(axis=0) > 64)[0]
    foot_x = (xs.min() + xs.max()) / 2 if len(xs) else sub.width / 2
    sub = sub.resize((max(1, round(sub.width * s)), max(1, round(sub.height * s))), Image.Resampling.LANCZOS)
    canvas = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    x = round(w / 2 - foot_x * s)
    y = h - feet_margin - sub.height
    canvas.alpha_composite(sub, (max(0, min(w - sub.width, x)), max(0, y)))
    return canvas


def cover(img: Image.Image, w: int, h: int) -> Image.Image:
    s = max(w / img.width, h / img.height)
    big = img.resize((round(img.width * s), round(img.height * s)), Image.Resampling.LANCZOS)
    x, y = (big.width - w) // 2, (big.height - h) // 2
    return big.crop((x, y, x + w, y + h)).convert('RGB')


def save(img: Image.Image, path: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if path.endswith('.webp'):
        img.save(path, quality=86, method=6)
    else:
        img.save(path, optimize=True)


if __name__ == '__main__':
    sys.exit(main())
