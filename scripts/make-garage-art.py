# Draws the flat pictures for the GARAGE (the car builder), then `npm run draw-art`
# gives them the soft shaded style.
#   python scripts/make-garage-art.py
#
# The drawings live in scripts/garage_art/, one file per vehicle:
#   common.py    colors, sizes and helpers (pieces, layouts, stickers)
#   shared.py    what every vehicle uses (group "garage": lift, wheels, paint cans,
#                accessories, bins, icons, road, scenery, the special-moment props)
#   fire_truck.py, monster_truck.py, race_car.py, police_car.py
#                each vehicle in pieces that snap together (its own group, e.g.
#                "firetruck"), where each piece sits (src/activities/<id>/layout.ts)
#                and its stickers.
# A new vehicle = a new file there + one line below.
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

import garage_art.shared  # noqa: E402,F401  (first: the vehicles' stickers reuse its drawings)
import garage_art.fire_truck  # noqa: E402,F401
import garage_art.monster_truck  # noqa: E402,F401
import garage_art.race_car  # noqa: E402,F401
import garage_art.police_car  # noqa: E402,F401

print('wrote garage art')
