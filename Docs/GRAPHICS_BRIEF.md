# Graphics brief: what Tim wants to look better

Answers from Tim, December 29, 2026. The rules for the work are in [AGENTS.md](../AGENTS.md).
"Tim said" is what he chose or wrote. "Found in the project" was added by Claude to help you find things.

## 1. The most important thing: movement
**Tim said:** "Too choppy, movements aren't as smooth as they could be, joints are awkward."

- **What he means by choppy:** stiff or sudden moves. The picture itself runs smoothly; characters snap from one pose to the next.
  So this is not a speed problem, and making models lighter will not fix it.
- **Who:** all of them. The four heroes, Bear, the Chef, the animals and moles, and the vehicles (digger arm, crane, trucks, train, plane).

**What good looks like**
- A move starts gently, has a clear middle and settles softly. The body, head and arms don't all start and stop at the same moment.
- Shoulders, elbows, hips and knees look like one soft toy bending. No gap, no pinched edge, no ball sticking out, in every pose.
- Heavy things move heavily: a crane or a digger arm swings a little and comes to rest.
- The child's touch still gets an answer at once. Smooth must never mean late.
- Still 55 to 60 frames per second on the iPad 8.

**Found in the project**
- Heroes: each arm and leg is two separate stiff pieces that meet at the joint. The shapes are in `scripts/models/heroes.ts`
  (`arm-upper`, `arm-lower`, `thigh`, `shin`), the poses and the springs between them in `src/core/hero/Hero3D.ts`.
- Bear is the only one with bones, so his joints can really bend: `scripts/make-bear-model.ts` and `src/core/three/Bear3D.ts`.
  The others may not get bones (AGENTS.md, rule 5). First try pieces that overlap in a round shape at the joint. If that isn't
  good enough, explain why and ask.
- Chef: `src/core/ui/PuppetChef.ts`. Animals: `src/core/farm/Animal.ts`. Moles: `src/core/hero/Mole.ts`.

**Who does it:** Tim chose that the graphics agent may change character movement, within limits. The files and
the limits are in AGENTS.md, under "What you may change" and "Changing movement".

## 2. The look: same toys, richer
**Tim said:** same toys, richer. Keep today's rounded, friendly toy look and add detail, better light and livelier backgrounds.

- Not a new style: no realistic, wooden or handmade clay look.
- Light belongs to every game (`src/core/three/light.ts`): ask before changing it, as AGENTS.md says.
- "Richer" has to fit the memory limits. See the table in [art/before/README.md](../art/before/README.md).

## 3. The order
1. The **fire truck** (`fire-truck`), then stop for Tim's OK. A vehicle can't show arms and legs, so also show Bear at the wheel
   and how the ladder, the wheels and the truck's hop move.
2. The **Whoosh Squad**: Zip, Scoot, Kite and Tug and their 16 games. Do one hero first, and stop for Tim's OK before the other three:
   they share one body and one set of moves.
3. The other worlds: Tim hasn't chosen an order yet. Ask.

## 4. What must stay
**Tim said:** nothing is off limits. Bear, the heroes, the menus and the app icon may all be improved.

They must stay recognizable (AGENTS.md). Everything in "Rules that keep the games working" still applies.

## Not decided yet: ask Tim
- Which world comes after the Whoosh Squad.
- Whether the App Store pictures are made again when the new look is done.
