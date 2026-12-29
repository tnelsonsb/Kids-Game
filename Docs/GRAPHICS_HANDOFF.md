# Graphics handoff notes

Keep this file current. The next agent has not seen your conversation. What each heading means: AGENTS.md, "Handoff notes".
Copy the block below for each game or world, newest first. The look before the work: tag `before-graphics` and `art/before/`.

---

## Garage / Fire Truck

### Status
Waiting for Tim's review of the water cannon on iPad 8. Tim confirmed the truck preview worked and approved the FireSpecial visual exception on December 29, 2026. Tim selected concept A on December 29, 2026. Branch graphics-fire-truck from graphics at 2c2c790.

### Changed
- src/core/garage/steps/specials.ts changes FireSpecial visuals only. A blue and yellow nozzle swings up on approach, recoils at the tap and folds away. Two reusable Phaser Graphics objects draw the nozzle and a continuous arc with travelling reflections, droplets, foam and rising steam. The visible outlet follows the ladder at the existing waterFrom.x. The original 480 ms travel, 700 ms splash sound, 500 ms delay plus 1500 ms flame shrink, completion callback, tap and automatic trigger remain in place. City SprayStep is separate and untouched.
- scripts/models/firetruck.ts rounds the truck and widens the side window. The shine sits by the seat, away from Bear's eyes. Yellow axle caps mark the wheel positions. The steering wheel has a column and spoke.
- src/core/garage/Vehicle.ts follows the existing drive motion after the scene update, only when firetruck.ladder is present. The tyres move up to 5 local pixels, the ladder rocks by at most 1.24 degrees and Bear leans back and settles later. Wheel spin, tap response, hop timing, layout, and seat anchor stay unchanged.
- scripts/garage_art/fire_truck.py adds ladder rungs, a hose and lockers to garage.sticker-fire-truck. Regenerated flat and shaded art, the reward, ui.world-garage, ui.tile-fire-truck, ui.tile-fire-rescue and art/icon/fire-truck.png. No installed app icon or iOS files changed.

### Models
No keys added or removed. Fire Truck uses all seven firetruck pieces. City / Fire Rescue shares frame, body, glass, interior and siren. Its own details, hose, extending ladder and wheels remain separate. Keep the trim(d, false) output stable for rescue. Shared wheels, lighting and Bear animation code are untouched.

### Style decisions
Warm ivory ladder rails (#fff4dc), blue supports (#4878a9), coils of yellow hose (#ffb727), silver shutters with darker recessed borders. Keep the child's paint and leave space around Bear's face.

### Numbers
- firetruck.glb went from 467,968 to 446,640 bytes. Website offline file list went from 200,599.61 to 200,588.43 KiB including the new spray (200,586.55 KiB before the spray).
- Fire Truck model photos stayed at 32.8 MB and all 3D pictures at 41.3 MB. Fire Rescue stayed at 56.1 MB and 69.5 MB respectively.

### Tried and dropped
Separate dots left gaps in the water. Drawing the splash colours in separate passes also avoids rings around each bead. The first cab left a point behind the front tyre. Extending the bottom edge around the arch gave the bevel enough room. Added a spoke and column after the bare steering rim looked disconnected. Reused the existing hop instead of adding a second timer.

### Outside help
OpenAI ImageGen truck and water concepts from Tim's own screenshots, reference only. No generated picture, outside asset, font or new licensed dependency shipped. Used the existing Three.js (MIT) pipeline and project browser tests.

### Needs a game change
Stickers can still cover the window. Protecting the view would require changing accessory placement. The ghost contrast and main hop curve belong to the assembly and driving steps. Neither was changed.

### Known problems and checks not run
- Setup, typecheck, build, check-art (822 models), five picture renders, step-pictures through the sticker for Fire Truck and Fire Rescue, and play-all garage offline (4/4) passed on Windows. Tested a targeted combination of drags and taps, blue paint, star, heart and one hop. Desktop test frames do not measure device performance.
- Tim still needs to check the new effect and 55 to 60 fps on iPad 8. No agent device or TestFlight run. The installer reported five existing dependency warnings. No dependency changes.
- Local art/Water-Cannon.html contains the spray replay. Fire Truck step captures after the water update are in art/water-final-steps. The separate replay captures the tap because the standard drive screenshot is taken too early.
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
