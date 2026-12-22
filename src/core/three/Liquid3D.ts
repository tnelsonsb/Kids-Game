import Phaser from 'phaser';
import * as T from 'three';
import type { Liquid } from './mode';
import { type Model3D, setModel } from './Model3D';

/** Seen this much from above, like the jar and the glass (VESSEL_PITCH in scripts/models/smoothie.ts). */
const PITCH = 0.2;
const ROUND = 36;
/** Rings on the surface, so it can wave. */
const RINGS = [1, 0.8, 0.55, 0.28];

const material = () => new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.25, transparent: true });

/** THE DRINK in a see-through jar or glass: round, with a real top that you see from above and that waves. */
export class Liquid3D implements Liquid {
  readonly container: Phaser.GameObjects.Container;
  private mesh = liquidMesh();
  private now = '';

  constructor(
    scene: Phaser.Scene,
    private bottom: number,
    private bottomHalf: number,
  ) {
    const root = new T.Group();
    this.mesh.rotation.x = PITCH;
    root.add(this.mesh);
    const model: Model3D = {
      root,
      front: 1.2,
      back: 1.2,
      shadows: false,
      facing: true,
      placed: (alpha, order) => {
        this.mesh.material.opacity = alpha;
        this.mesh.renderOrder = order;
      },
      dispose: () => undefined,
    };
    this.container = scene.add.container(0, 0);
    setModel(this.container, model);
    this.container.once(Phaser.GameObjects.Events.DESTROY, () => {
      root.removeFromParent();
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
    });
  }

  set(top: number, half: number, color: number, wave: number, time: number): void {
    const m = this.mesh.material;
    m.color.setHex(color);
    m.emissive.setHex(color);
    // (A still drink that didn't change needs no new shape.)
    const now = wave > 0 ? '' : `${top},${half}`;
    if (now && now === this.now) return;
    this.now = now;
    const p = this.mesh.geometry.attributes.position as T.BufferAttribute;
    // Heights shrink a little when seen from above; make up for that, so levels match the glass.
    const up = 1 / Math.cos(PITCH) / 100;
    let v = 0;
    const row = (r: number, y: number, waving: number) => {
      for (let i = 0; i <= ROUND; i++) {
        const a = (i / ROUND) * Math.PI * 2;
        const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
        const h = waving ? waving * (Math.sin(time * 9 + x * 5) * 6 + Math.sin(time * 7 + z * 6) * 5) : 0;
        p.setXYZ(v++, x, (h - y) * up, z);
      }
    };
    row(this.bottomHalf / 100, this.bottom, 0);
    row(half / 100, top, wave);
    for (const k of RINGS) row((half * k) / 100, top, wave);
    p.setXYZ(v, 0, -top * up, 0);
    p.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

function liquidMesh(): T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> {
  const g = new T.BufferGeometry();
  const wide = ROUND + 1;
  const rows = 2 + RINGS.length;
  g.setAttribute('position', new T.BufferAttribute(new Float32Array((rows * wide + 1) * 3), 3).setUsage(T.DynamicDrawUsage));
  const index: number[] = [];
  for (let r = 0; r < rows - 1; r++) {
    if (r === 1) continue; // (the wall and the top share an edge but not their shading)
    for (let i = 0; i < ROUND; i++) {
      const a = r * wide + i;
      index.push(a, a + 1, a + wide, a + 1, a + wide + 1, a + wide);
    }
  }
  const last = (rows - 1) * wide;
  for (let i = 0; i < ROUND; i++) index.push(last + i, last + i + 1, rows * wide);
  g.setIndex(index);
  const mesh = new T.Mesh(g, material());
  mesh.frustumCulled = false;
  return mesh;
}

/** One drink, to get the graphics chip ready while loading. */
export function rehearsalLiquid(): T.Object3D {
  const m = liquidMesh();
  m.geometry.computeVertexNormals();
  return m;
}
