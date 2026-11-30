# Packs rendered chef frames into one picture per animation ("sprite sheets") for the
# game, and copies the food renders. Run by scripts/blender.ts after rendering.
#   python pack.py <render_dir> <out_dir>
import glob
import json
import os
import re
import sys

from PIL import Image

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
COLS = 6
info = {}
groups = {}
for path in sorted(glob.glob(os.path.join(src, "chef-*-*.png"))):
    m = re.match(r"chef-(\w+)-(\d+)\.png", os.path.basename(path))
    if m:
        groups.setdefault(m.group(1), []).append(path)
for name, paths in groups.items():
    frames = [Image.open(p).convert("RGBA") for p in paths]
    w, h = frames[0].size
    cols = min(COLS, len(frames))
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * w, rows * h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.paste(f, ((i % cols) * w, (i // cols) * h))
    sheet.save(os.path.join(out, f"chef-{name}.png"), optimize=True)
    info[name] = {"frames": len(frames), "width": w, "height": h}
    print(f"chef-{name}.png: {len(frames)} frames")
for food in ("pepperoni", "dough-flat"):
    p = os.path.join(src, f"{food}.png")
    if os.path.exists(p):
        Image.open(p).save(os.path.join(out, f"{food}.png"), optimize=True)
with open(os.path.join(out, "sheets.json"), "w") as f:
    json.dump(info, f, indent=1)
