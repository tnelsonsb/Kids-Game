# 3D upgrade: plan and technical notes

Read CLAUDE.md first: its rules (no reading, one finger, nothing is ever wrong, offline, private) all still apply.
`bear-3d-reference.html` (same folder) is the approved look: smooth toy style. Open it in a browser with internet access.

## Decisions (made by the owner)
- One world at a time: Garage, Construction, Farm, Winter, Kitchen, Studio. The fire truck is the proof.
- The 2D version goes to the App Store first. 3D is one big update, released only when all six worlds match.
- Art Studio: Bear, easel and crayons become 3D; drawings stay flat on the paper.
- Fixed camera with small automatic moves. No free camera.
- Voices, music, sounds, saves, parent settings and gameplay do not change.

## Branch rules
- **The 3D upgrade is finished** and has been in `main` since December 22, 2026. The old `3d` branch is history: don't work on it.
- Graphics work now goes on the `graphics` branch, or a branch made from it (see AGENTS.md). It starts from the tag `before-graphics`.
- **Never commit to `main` or push to it without the owner's OK**: .github/workflows/deploy.yml publishes the public website on every push to main.
- The repository is public. Test with `npm run dev` over Wi-Fi. TestFlight builds only when the owner asks for one.

## Approach
Phaser keeps running the game (touch, steps, tweens, timing, buttons) on a transparent canvas on top. Three.js draws the world on its own canvas behind it.

1. **Handles.** Steps move Phaser images and containers on the 1600 x 1200 stage. Keep those as invisible handles; each 3D model copies its handle's world position, scale, angle, visibility and tint every frame. Existing tweens (popIn, squash...) then work unchanged.
2. **One swap point.** Nearly all art goes through `addArt()` in src/core/art.ts. In 3D mode it looks up a model for the picture key; with no model it shows the picture as a flat card inside the 3D scene, so a half-converted game still plays.
3. **Depth.** `setDepth()` is called in over 200 places. Convert it to real depth in one shared function.
4. **Viewing angle.** Games are side-on; pizza and cupcakes are seen from above. Keep that with a slight tilt and a long lens, so touch spots still line up.
5. **Switch.** A per-game 2D/3D setting, plus `?3d` in the address for testing. 2D must keep working exactly as today.
6. **Fallback.** Only if two canvases prove too slow or heavy: discuss alternatives with the owner first.

## Things found in the code
- src/main.ts creates Phaser with an opaque background colour; 3D mode needs a transparent canvas. Scene fades use the Phaser camera and should keep covering everything.
- vite.config.ts: the offline list (`globPatterns`) has no model file types, so add them. The security policy allows scripts and workers only from the app itself, so bundle Three.js from npm (never a CDN) and avoid model compression that needs outside or blob workers or WebAssembly.
- Bear is used through src/core/ui/PuppetBear.ts everywhere. Make the 3D Bear a drop-in with the same methods (watch, stopWatching, reach, mouthOpen, mouthClosed, nod, happy, wave, normal, wear, nose, swim, hop, blinkNow, waistY, container). `wear()` returns an object that callers position and rotate.
- The reference Bear only sits. The game also needs him standing, hopping, driving (small, in cabs), sliding, swinging, swimming and sledding.
- In the reference, 1 unit = 100 stage px, with the same joints as puppetRigs.ts. It shapes its models when the page loads; the game should load finished model files instead.
- src/core/cooking/Dish.ts and src/core/bakery/Pan.ts paint sauce, cheese and frosting into Phaser textures, which the 3D canvas cannot read cheaply. They need a new painting method (phase 7).
- src/core/studio/Canvas.ts is also used by the winter RollStep and SledStep.
- Dirt, pit and cement change by swapping 3 or 4 pictures (`setTexture`). Use a set of models the same way.
- Paint and sticker steps (src/core/decorate) are shared by Garage and Construction; stickers also by Winter.

## Phases (stop after each one for the owner's OK)
| Phase | Build | Go-ahead check |
|---|---|---|
| 1 Foundation | `3d` branch, 3D layer, handles, lighting, model files, switch, Bear in standing, hopping and driving poses, plus a simpler small Bear for cabs | Smooth on the iPad 8; works in airplane mode; 2D unchanged |
| 2 Proof | Fire truck, start to finish, including the campfire | A child finishes it unaided; smooth; owner likes the look |
| 3 Garage | Monster truck, race car, police car and their special moments | All four play through |
| 4 Construction | House, road, pool, then playground | Digging and pouring feel as good as today; Bear plays on everything |
| 5 Farm | Four animals first, then feeding, garden, eggs, tractor | Animals match Bear's quality |
| 6 Winter | Tree, snowman, lights, then sledding | Night scenes stay smooth |
| 7 Kitchen | Smoothies, sandwich, pancakes, then both pizzas (with Chef) and cupcakes | Sauce, frosting and drinks look right |
| 8 Studio and finish | Studio, home screen, stickers, store screenshots | Full play-through, then release |

## Speed
Aim for 60 frames a second on the iPad 8 and never below 30. The reference page ran at 57 on a similar iPad; the iPad 8 itself is untested. If it struggles: simpler models, fewer live shadows, then lower sharpness. Load one game's models at a time and release them at the hub, as pictures are today.
