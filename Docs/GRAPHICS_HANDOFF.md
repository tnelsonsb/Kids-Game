# Graphics handoff notes

Keep this file current. The next agent has not seen your conversation. What each heading means: AGENTS.md, "Handoff notes".
Copy the block below for each game or world, newest first. The look before the work: tag `before-graphics` and `art/before/`.

---

## Garage / Fire Truck

### Status
Waiting for Tim's review on iPad 8. Tim selected concept A on December 29, 2026. Branch graphics-fire-truck from graphics at 2c2c790.

### Changed
- scripts/models/firetruck.ts rounds the truck and widens the side window. The shine sits by the seat, away from Bear's eyes. Yellow axle caps mark the wheel positions. The steering wheel has a column and spoke.
- src/core/garage/Vehicle.ts follows the existing drive motion after the scene update, only when firetruck.ladder is present. The tyres move up to 5 local pixels, the ladder rocks by at most 1.24 degrees and Bear leans back and settles later. Wheel spin, tap response, hop timing, layout, seat anchor and spray origin stay unchanged.
- scripts/garage_art/fire_truck.py adds ladder rungs, a hose and lockers to garage.sticker-fire-truck. Regenerated flat and shaded art, the reward, ui.world-garage, ui.tile-fire-truck, ui.tile-fire-rescue and art/icon/fire-truck.png. No installed app icon or iOS files changed.

### Models
No keys added or removed. Fire Truck uses all seven firetruck pieces. City / Fire Rescue shares frame, body, glass, interior and siren. Its own details, hose, extending ladder and wheels remain separate. Keep the trim(d, false) output stable for rescue. Shared wheels, lighting and Bear animation code are untouched.

### Style decisions
Warm ivory ladder rails (#fff4dc), blue supports (#4878a9), coils of yellow hose (#ffb727), silver shutters with darker recessed borders. Keep the child's paint and leave space around Bear's face.

### Numbers
- firetruck.glb went from 467,968 to 446,640 bytes. Website offline file list went from 200,599.61 to 200,586.55 KiB.
- Fire Truck model photos stayed at 32.8 MB and all 3D pictures at 41.3 MB. Fire Rescue stayed at 56.1 MB and 69.5 MB respectively.

### Tried and dropped
The first cab left a point behind the front tyre. Extending the bottom edge around the arch gave the bevel enough room. Added a spoke and column after the bare steering rim looked disconnected. Reused the existing hop instead of adding a second timer.

### Outside help
OpenAI ImageGen concept from Tim's own screenshots, reference only. No generated picture, outside asset, font or new licensed dependency shipped. Used the existing Three.js (MIT) pipeline and project browser tests.

### Needs a game change
Stickers can still cover the window. Protecting the view would require changing accessory placement. The ghost contrast and main hop curve belong to the assembly and driving steps. Neither was changed.

### Known problems and checks not run
- Setup, typecheck, build, check-art (822 models), five picture renders, step-pictures through the sticker for Fire Truck and Fire Rescue, and play-all garage offline (4/4) passed on Windows. Tested a targeted combination of drags and taps, blue paint, star, heart and one hop. Desktop test frames do not measure device performance.
- Tim still needs to check touch and 55 to 60 fps on iPad 8. No device or TestFlight run. The installer reported five existing dependency warnings. No dependency changes.
- Local review in the separate worktree under art/Fire-Truck.html includes the 32-frame replay. Standard final captures are under art/after. The gallery uses the targeted blue run for steps 3 and 4 to match the original paint.

---

## (game or world)

### Status

### Changed

### Models

### Style decisions

### Numbers

### Tried and dropped

### Outside help

### Needs a game change

### Known problems and checks not run
